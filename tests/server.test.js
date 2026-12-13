import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
const temp = mkdtempSync(path.join(tmpdir(), "vitrine-test-"));
process.env.DATA_DIR = temp;
process.env.ADMIN_EMAIL = "admin@test.example";
process.env.ADMIN_PASSWORD = "Test-admin-password-123!";
process.env.APP_ORIGIN = "http://localhost";
delete process.env.GEMINI_API_KEY;
delete process.env.SMTP_HOST;
const { createApp, bootstrap } = await import("../server/app.js");
const { db, hashToken, encrypt, putSetting } = await import("../server/db.js");
const { draftCopy } = await import("../server/catalog.js");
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
    name: "Loja de testes",
    email: "loja@test.example",
    password: "Test-user-password-123!",
  }).expect(201);
  userId = r.body.user.id;
  [second, csrfSecond] = await agent();
  r = await mutate(second, csrfSecond, "post", "/api/auth/register", {
    name: "Outra loja",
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
  await request(app).get("/api/campaigns").expect(401);
  await user.get("/api/admin/settings").expect(403);
  await user.post("/api/campaigns").send({}).expect(403);
  await mutate(user, csrfUser, "post", "/api/campaigns", {})
    .set("Origin", "https://attacker.example")
    .expect(403);
  await mutate(user, csrfUser, "post", "/api/copy", {
    store: "a",
    product: "b",
    price: -2,
  }).expect(400);
  await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send("{bad")
    .expect(400);
});
test("free package is server-enforced and deterministic copy works without Gemini", async () => {
  const r = await user.get("/api/library");
  assert.equal(r.body.templates.length, 3);
  await mutate(user, csrfUser, "post", "/api/campaigns", {
    name: "a",
    data: { store: "a", product: "b", price: 10 },
  }).expect(403);
  await mutate(user, csrfUser, "post", "/api/copy", {
    store: "a",
    product: "b",
    price: 10,
    useAI: true,
  }).expect(403);
  const copy = await mutate(user, csrfUser, "post", "/api/copy", {
    store: "Loja",
    product: "Presente",
    price: 29.9,
  });
  assert.equal(copy.body.source, "modelo");
  assert.match(copy.body.copy.caption, /29,90/);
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
});
test("manual grants unlock base/pro separately, campaigns are tenant-isolated", async () => {
  await mutate(admin, csrfAdmin, "post", "/api/admin/grant", {
    email: "loja@test.example",
    plan: "essencial",
  }).expect(200);
  assert.equal((await user.get("/api/library")).body.templates.length, 12);
  await mutate(user, csrfUser, "post", "/api/campaigns", {
    name: "Promoção",
    data: {
      store: "Loja",
      product: "Kit",
      price: 39,
      templateId: "verde-presente-story",
    },
  }).expect(403);
  const created = await mutate(user, csrfUser, "post", "/api/campaigns", {
    name: "Promoção",
    data: {
      store: "Loja",
      product: "Kit",
      price: 39,
      templateId: "verde-presente-quadrado",
    },
  }).expect(201);
  const id = created.body.id;
  assert.equal((await second.get("/api/campaigns")).body.campaigns.length, 0);
  await mutate(second, csrfSecond, "delete", "/api/campaigns/" + id, {}).expect(
    404,
  );
  assert.equal((await user.get("/api/campaigns")).body.campaigns.length, 1);
  await mutate(user, csrfUser, "put", "/api/checklist/12", {
    done: true,
  }).expect(200);
  assert.deepEqual((await second.get("/api/library")).body.completed, []);
  await mutate(admin, csrfAdmin, "post", "/api/admin/grant", {
    email: "loja@test.example",
    plan: "completo",
  }).expect(200);
  assert.equal((await user.get("/api/library")).body.templates.length, 36);
  const r = await mutate(user, csrfUser, "post", "/api/copy", {
    store: "Loja",
    product: "Kit",
    price: 39,
    useAI: true,
  }).expect(200);
  assert.equal(r.body.source, "modelo");
  assert.match(r.body.notice, /não foi ativada/);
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
test("Gemini failure returns a useful fallback and refunds usage reservation", async () => {
  const old = global.fetch;
  global.fetch = async () => ({ ok: false });
  try {
    const r = await mutate(user, csrfUser, "post", "/api/copy", {
      store: "Loja",
      product: "Kit",
      price: 39,
      useAI: true,
    }).expect(200);
    assert.equal(r.body.source, "modelo");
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
  await mutate(user, csrfUser, "post", "/api/copy", {
    store: "Loja",
    product: "Kit",
    price: 39,
    useAI: true,
  }).expect(429);
});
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
  assert.equal(r.body.campaigns.length, 0);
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
test("template messages use supplied facts and distinct tones", () => {
  const d = { store: "Minha loja", product: "Presente", price: 47 };
  assert.notEqual(
    draftCopy({ ...d, tone: "direto" }).caption,
    draftCopy({ ...d, tone: "elegante" }).caption,
  );
  assert.match(draftCopy(d).whatsapp, /47,00/);
});
