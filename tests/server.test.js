import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
const temp = mkdtempSync(path.join(tmpdir(), "ceia-test-"));
process.env.DATA_DIR = temp;
process.env.ADMIN_EMAIL = "admin@test.example";
process.env.ADMIN_PASSWORD = "Test-admin-password-123!";
process.env.APP_ORIGIN = "http://localhost";
delete process.env.GEMINI_API_KEY;
delete process.env.SMTP_HOST;
const { createApp, bootstrap } = await import("../server/app.js");
const { db, hashToken, encrypt, putSetting } = await import("../server/db.js");
const app = createApp();
let admin, user, second, csrfAdmin, csrfUser, csrfSecond, userId, secondId;
async function agent() {
  const a = request.agent(app),
    r = await a.get("/api/csrf");
  return [a, r.body.token];
}
const mutate = (a, token, method, url, body) =>
  a[method](url).set("x-csrf-token", token).send(body);
before(async () => {
  await bootstrap();
  [admin, csrfAdmin] = await agent();
  await mutate(admin, csrfAdmin, "post", "/api/auth/login", {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  }).expect(200);
  [user, csrfUser] = await agent();
  let r = await mutate(user, csrfUser, "post", "/api/auth/register", {
    name: "Cozinha de testes",
    email: "loja@test.example",
    password: "Test-user-password-123!",
  }).expect(201);
  userId = r.body.user.id;
  [second, csrfSecond] = await agent();
  r = await mutate(second, csrfSecond, "post", "/api/auth/register", {
    name: "Outra pessoa",
    email: "outra@test.example",
    password: "Test-other-password-123!",
  }).expect(201);
  secondId = r.body.user.id;
});
after(() => {
  db.close();
  rmSync(temp, { recursive: true, force: true });
});
test("credentials are hashed, sessions are HttpOnly and administrator has full access", async () => {
  const row = db.prepare("SELECT * FROM users WHERE id=?").get(userId);
  assert.notEqual(row.password, "Test-user-password-123!");
  assert.equal(row.email_verified, 0);
  const r = await admin.get("/api/me");
  assert.equal(r.body.user.plan, "completo");
  const s = await agent();
  const login = await mutate(s[0], s[1], "post", "/api/auth/login", {
    email: "loja@test.example",
    password: "Test-user-password-123!",
  });
  assert.match(login.headers["set-cookie"].join(), /HttpOnly/);
  assert.match(login.headers["set-cookie"].join(), /SameSite=Lax/);
});
test("authentication, roles, CSRF, cross-origin and malformed bodies are enforced", async () => {
  await request(app).get("/api/recipes").expect(401);
  await user.get("/api/admin/settings").expect(403);
  await user
    .put("/api/recipe-state/01")
    .send({ favorite: true, inMenu: true })
    .expect(403);
  await mutate(user, csrfUser, "put", "/api/recipe-state/01", {
    favorite: true,
    inMenu: true,
  })
    .set("Origin", "https://attacker.example")
    .expect(403);
  await mutate(admin, csrfAdmin, "post", "/api/chef", {
    question: "oi",
  }).expect(400);
  await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send("{bad")
    .expect(400);
});
test("free package sees five recipes and cannot use AI", async () => {
  const preview = await user.get("/api/recipes").expect(200);
  assert.equal(preview.body.recipes.length, 5);
  assert.equal(preview.body.total, 500);
  assert.deepEqual(
    preview.body.recipes.map((recipe) => recipe.category),
    ["Entradas", "Principais", "Acompanhamentos", "Sobremesas", "Bebidas"],
  );
  await mutate(user, csrfUser, "post", "/api/chef", {
    question: "Posso trocar nozes?",
  }).expect(403);
});
test("purchase access requires verified email; webhook authenticates, deduplicates and handles refunds", async () => {
  putSetting("webhook_secret", encrypt("private-webhook-token-with-32-chars"));
  putSetting("product_essencial", "prod-base");
  putSetting("product_completo", "prod-full");
  const body = {
    order_id: "order-1",
    order_status: "paid",
    Customer: { email: "loja@test.example" },
    Product: { product_id: "prod-full" },
  };
  await request(app).post("/api/webhooks/kiwify").send(body).expect(401);
  await request(app)
    .post("/api/webhooks/kiwify?token=private-webhook-token-with-32-chars")
    .send(body)
    .expect(200);
  assert.equal((await user.get("/api/me")).body.user.plan, "free");
  db.prepare("UPDATE users SET email_verified=1 WHERE id=?").run(userId);
  assert.equal((await user.get("/api/me")).body.user.plan, "completo");
  const before = db
    .prepare("SELECT updated FROM orders WHERE id=?")
    .get("order-1").updated;
  const duplicate = await request(app)
    .post("/api/webhooks/kiwify?token=private-webhook-token-with-32-chars")
    .send(body);
  assert.equal(duplicate.body.duplicate, true);
  assert.equal(
    db.prepare("SELECT updated FROM orders WHERE id=?").get("order-1").updated,
    before,
  );
  await request(app)
    .post("/api/webhooks/kiwify?token=private-webhook-token-with-32-chars")
    .send({ ...body, order_status: "refunded" })
    .expect(200);
  assert.equal((await user.get("/api/me")).body.user.plan, "free");
  await request(app)
    .post("/api/webhooks/kiwify?token=private-webhook-token-with-32-chars")
    .send(body);
  assert.equal((await user.get("/api/me")).body.user.plan, "free");
  await request(app)
    .post("/api/webhooks/kiwify?token=private-webhook-token-with-32-chars")
    .send({ ...body, Customer: { email: "outra@test.example" } })
    .expect(409);
  putSetting("checkout_completo", "https://pay.kiwify.com.br/exemplo");
  assert.equal(
    (await user.get("/api/config")).body.plans.find(
      (plan) => plan.id === "completo",
    ).available,
    false,
  );
  await mutate(user, csrfUser, "post", "/api/checkout", {
    plan: "completo",
  }).expect(503);
  putSetting("checkout_completo", "");
});
test("manual grants unlock recipes and AI according to package", async () => {
  await mutate(admin, csrfAdmin, "post", "/api/admin/grant", {
    email: "loja@test.example",
    plan: "essencial",
  }).expect(200);
  assert.equal((await user.get("/api/recipes")).body.recipes.length, 500);
  await mutate(user, csrfUser, "post", "/api/chef", {
    question: "Posso preparar antes?",
  }).expect(403);
  await mutate(admin, csrfAdmin, "post", "/api/admin/grant", {
    email: "loja@test.example",
    plan: "completo",
  }).expect(200);
  await mutate(user, csrfUser, "post", "/api/chef", {
    question: "Posso preparar antes?",
  }).expect(503);
});
test("settings secrets never return to clients and checkout validates host and seller details", async () => {
  const base = {
    checkout_essencial: "",
    checkout_completo: "",
    product_essencial: "prod-base",
    product_completo: "prod-full",
    gemini_model: "gemini-2.5-flash-lite",
    support_email: "",
    seller_name: "",
    seller_document: "",
  };
  await mutate(admin, csrfAdmin, "put", "/api/admin/settings", {
    ...base,
    checkout_essencial: "https://evil.example/pay",
  }).expect(400);
  await mutate(admin, csrfAdmin, "put", "/api/admin/settings", {
    ...base,
    checkout_essencial: "https://pay.kiwify.com.br/exemplo",
  }).expect(400);
  await mutate(admin, csrfAdmin, "put", "/api/admin/settings", {
    ...base,
    gemini_key: "not-a-real-key",
  }).expect(200);
  const r = await admin.get("/api/admin/settings");
  assert.equal(r.body.hasGeminiKey, true);
  assert.ok(!JSON.stringify(r.body).includes("not-a-real-key"));
  assert.notEqual(
    db.prepare("SELECT value FROM settings WHERE key='gemini_key'").get().value,
    "not-a-real-key",
  );
  await mutate(user, csrfUser, "post", "/api/checkout", {
    plan: "essencial",
  }).expect(503);
  await mutate(second, csrfSecond, "post", "/api/checkout", {
    plan: "essencial",
  }).expect(403);
});
test("Gemini failure returns clear error and refunds usage reservation", async () => {
  const old = global.fetch;
  global.fetch = async () => ({ ok: false });
  try {
    const response = await mutate(user, csrfUser, "post", "/api/chef", {
      question: "Posso preparar antes?",
    }).expect(503);
    assert.match(response.body.error, /não respondeu/);
    assert.equal(
      db.prepare("SELECT count FROM usage WHERE user_id=?").get(userId).count,
      0,
    );
  } finally {
    global.fetch = old;
  }
});
test("Gemini quota is enforced server-side", async () => {
  const day = new Date().toISOString().slice(0, 10);
  db.prepare(
    "INSERT INTO usage VALUES(?,?,20) ON CONFLICT(user_id,day) DO UPDATE SET count=20",
  ).run(userId, day);
  await mutate(user, csrfUser, "post", "/api/chef", {
    question: "Posso preparar antes?",
  }).expect(429);
});
test("recipe catalog has 500 complete recipes and a gated free preview", async () => {
  const full = await admin.get("/api/recipes").expect(200);
  assert.equal(full.body.recipes.length, 500);
  assert.deepEqual(
    Object.fromEntries(
      full.body.categories
        .slice(1)
        .map((category) => [
          category,
          full.body.recipes.filter((recipe) => recipe.category === category)
            .length,
        ]),
    ),
    {
      Entradas: 110,
      Principais: 120,
      Acompanhamentos: 50,
      Sobremesas: 165,
      Bebidas: 55,
    },
  );
  for (const recipe of full.body.recipes) {
    assert.ok(recipe.ingredients.length >= 4);
    assert.ok(recipe.steps.length >= 3);
    assert.ok(recipe.minutes === null || recipe.minutes > 0);
    assert.ok(recipe.servings === null || recipe.servings > 0);
  }
  const preview = await second.get("/api/recipes").expect(200);
  assert.equal(preview.body.recipes.length, 5);
  assert.equal(preview.body.total, 500);
  assert.equal(preview.body.preview, true);
});
test("favorites, chosen recipes and shopping checks persist per account", async () => {
  await mutate(user, csrfUser, "put", "/api/recipe-state/01", {
    favorite: true,
    inMenu: true,
  }).expect(200);
  await mutate(user, csrfUser, "put", "/api/shopping-check", {
    itemKey: "01:0",
    done: true,
  }).expect(200);
  const own = await user.get("/api/recipe-state").expect(200);
  assert.deepEqual(
    own.body.saved.find((item) => item.recipeId === "01"),
    { recipeId: "01", favorite: 1, inMenu: 1 },
  );
  assert.ok(own.body.checked.includes("01:0"));
  const other = await second.get("/api/recipe-state").expect(200);
  assert.ok(!other.body.saved.some((item) => item.recipeId === "01"));
  assert.ok(!other.body.checked.includes("01:0"));
  await mutate(user, csrfUser, "put", "/api/recipe-state/99", {
    favorite: true,
    inMenu: true,
  }).expect(404);
});
test("chef assistant enforces package and handles provider failure without spending quota", async () => {
  await mutate(second, csrfSecond, "post", "/api/chef", {
    question: "Posso trocar nozes?",
  }).expect(403);
  const old = global.fetch;
  global.fetch = async () => ({ ok: false });
  try {
    const before =
      db
        .prepare("SELECT count FROM usage WHERE user_id=? AND day=?")
        .get(adminId(), new Date().toISOString().slice(0, 10))?.count || 0;
    await mutate(admin, csrfAdmin, "post", "/api/chef", {
      question: "Como preparo antes?",
      recipeId: "01",
    }).expect(503);
    const after =
      db
        .prepare("SELECT count FROM usage WHERE user_id=? AND day=?")
        .get(adminId(), new Date().toISOString().slice(0, 10))?.count || 0;
    assert.equal(after, before);
  } finally {
    global.fetch = old;
  }
});
test("chef assistant returns provider answer with recipe context", async () => {
  const old = global.fetch;
  let requestBody;
  global.fetch = async (_url, options) => {
    requestBody = JSON.parse(options.body);
    return {
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Prepare a farofa no dia anterior e aqueça antes de servir.",
                },
              ],
            },
          },
        ],
      }),
    };
  };
  try {
    const result = await mutate(admin, csrfAdmin, "post", "/api/chef", {
      question: "Posso adiantar a farofa?",
      recipeId: "22",
      history: [
        { role: "user", text: "Quero preparar antes." },
        { role: "assistant", text: "Organize a ceia por etapas." },
      ],
    }).expect(200);
    assert.equal(result.body.source, "gemini");
    assert.match(result.body.answer, /dia anterior/);
    assert.match(
      requestBody.contents.at(-1).parts[0].text,
      /Farofa natalina com castanhas/,
    );
    assert.equal(requestBody.contents[0].role, "user");
    assert.equal(requestBody.contents[1].role, "model");
    assert.match(
      requestBody.contents.at(-1).parts[0].text,
      /Bruschetta de tomate e manjericão/,
    );
  } finally {
    global.fetch = old;
  }
});
function adminId() {
  return db.prepare("SELECT id FROM users WHERE role='admin'").get().id;
}
test("verification tokens expire, are single-use, and prove email ownership", async () => {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO verifications VALUES(?,?,?)").run(
    hashToken(token),
    secondId,
    Date.now() + 60000,
  );
  await mutate(second, csrfSecond, "post", "/api/auth/verify", {
    token,
  }).expect(200);
  assert.equal((await second.get("/api/me")).body.user.emailVerified, true);
  await mutate(second, csrfSecond, "post", "/api/auth/verify", {
    token,
  }).expect(400);
});
test("password resets are single-use and invalidate old sessions", async () => {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO resets VALUES(?,?,?)").run(
    hashToken(token),
    secondId,
    Date.now() + 60000,
  );
  await mutate(second, csrfSecond, "post", "/api/auth/reset", {
    token,
    password: "Another-long-password-123!",
  }).expect(200);
  assert.equal((await second.get("/api/me")).body.user, null);
  await mutate(second, csrfSecond, "post", "/api/auth/reset", {
    token,
    password: "Another-long-password-123!",
  }).expect(400);
  await mutate(second, csrfSecond, "post", "/api/auth/login", {
    email: "outra@test.example",
    password: "Another-long-password-123!",
  }).expect(200);
});
test("account export is scoped and account deletion cascades", async () => {
  const r = await second.get("/api/account/export");
  assert.equal(r.body.user.email, "outra@test.example");
  assert.equal(r.body.recipes.length, 0);
  assert.equal(r.body.shoppingChecks.length, 0);
  await mutate(second, csrfSecond, "delete", "/api/account", {
    password: "Another-long-password-123!",
  }).expect(200);
  assert.equal(
    db.prepare("SELECT id FROM users WHERE id=?").get(secondId),
    undefined,
  );
  assert.equal((await second.get("/api/me")).body.user, null);
});
test("static server does not expose secrets; CSP and security headers exist", async () => {
  for (const url of ["/.env", "/.data/admin-access.txt", "/server/app.js"])
    await request(app).get(url).expect(404);
  const r = await request(app).get("/api/health");
  assert.match(r.headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.equal(r.headers["x-content-type-options"], "nosniff");
  assert.equal(r.headers["cache-control"], "no-store");
});
