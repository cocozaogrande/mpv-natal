import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const temp = mkdtempSync(path.join(tmpdir(), "vitrine-browser-"));
mkdirSync("work", { recursive: true });
const base = "http://127.0.0.1:3002";
const child = spawn(process.execPath, ["server/index.js"], {
  env: {
    ...process.env,
    DATA_DIR: temp,
    PORT: "3002",
    APP_ORIGIN: base,
    ADMIN_EMAIL: "admin@browser.example",
    ADMIN_PASSWORD: "Browser-test-password-123!",
    NODE_ENV: "test",
  },
  stdio: "pipe",
});
let browser;
try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(base + "/api/health")).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH === "bundled"
      ? {}
      : { executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" }),
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.getByRole("heading", { name: /Sua próxima/ }).waitFor();
  await page.evaluate(async () => {
    for (const img of document.images) {
      img.loading = "eager";
    }
    await Promise.all(
      [...document.images].map((i) => i.decode().catch(() => {})),
    );
  });
  await page.screenshot({ path: "work/landing-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "Direto", exact: true }).click();
  assert.match(
    await page.locator(".chat-bubble").innerText(),
    /Procurando um presente/,
  );
  await page
    .getByRole("button", { name: "Preciso pagar uma mensalidade?" })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "Preciso pagar uma mensalidade?" })
      .getAttribute("aria-expanded"),
    "true",
  );
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "No landing overflow at " + width,
    );
    if (width === 390)
      await page.screenshot({
        path: "work/landing-mobile.png",
        fullPage: true,
      });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "/login");
  await page
    .getByLabel("E-mail", { exact: true })
    .fill("admin@browser.example");
  await page
    .getByLabel("Senha", { exact: true })
    .fill("Browser-test-password-123!");
  await page.getByRole("button", { name: "Entrar na minha vitrine" }).click();
  await page.waitForURL("**/app");
  await page
    .getByRole("heading", { name: /Vamos criar algo bonito/ })
    .waitFor();
  await page.screenshot({ path: "work/dashboard-desktop.png", fullPage: true });
  await page.goto(base + "/app/artes");
  await page.getByLabel("Nome da sua loja").fill("Ateliê Aurora");
  await page.getByLabel("Produto ou oferta").fill("Kit de autocuidado");
  await page.getByLabel("Preço (R$)").fill("59.90");
  await page
    .getByRole("button", { name: "Baixar minha arte em PNG" })
    .waitFor();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar minha arte em PNG" }).click(),
  ]);
  assert.match(file.suggestedFilename(), /\.png$/);
  await file.saveAs("work/exported-art.png");
  await page
    .getByRole("button", { name: "Salvar campanha", exact: true })
    .click();
  await page
    .getByRole("status")
    .filter({ hasText: "Campanha salva" })
    .waitFor();
  await page.screenshot({ path: "work/studio-desktop.png", fullPage: true });
  await page.goto(base + "/app/campanhas");
  await page
    .getByRole("heading", { name: "Kit de autocuidado", exact: true })
    .waitFor();
  await page.goto(base + "/app/textos");
  await page.getByRole("button", { name: "Criar meus textos" }).click();
  await page.getByRole("heading", { name: "Mensagem para WhatsApp" }).waitFor();
  await page.getByLabel("Personalizar com IA").check();
  await page.getByRole("button", { name: "Criar meus textos" }).click();
  await page
    .getByText("A IA ainda não foi ativada.", { exact: false })
    .waitFor();
  await page.goto(base + "/app/calendario");
  await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().includes("/api/checklist/12") && r.request().method() === "PUT",
    ),
    page.locator(".calendar-card input").first().check(),
  ]);
  await page.reload();
  await page.getByText("1 de 13 ações concluídas").waitFor();
  await page.goto(base + "/app/calculadora");
  await page.getByLabel("Preço de venda (R$)").fill("10");
  assert.ok(await page.locator(".margin-result.negative").count());
  await page.goto(base + "/app/admin");
  await page
    .getByRole("heading", { name: "Inteligência artificial", exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Salvar configurações" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Configurações salvas" })
    .waitFor();
  for (const route of [
    "",
    "artes",
    "textos",
    "calendario",
    "calculadora",
    "campanhas",
    "pacotes",
    "conta",
    "admin",
  ]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base + "/app/" + route);
    await page.waitForSelector(".app-heading");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "No dashboard overflow at " + route,
    );
    if (route === "")
      await page.screenshot({
        path: "work/dashboard-mobile.png",
        fullPage: true,
      });
  }
  await page.getByRole("button", { name: "Abrir navegação" }).click();
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await page.waitForURL("**/login");
  await page.goto(base + "/cadastro");
  await page.getByLabel("Seu nome").fill("Cliente teste");
  await page
    .getByLabel("E-mail", { exact: true })
    .fill("cliente@browser.example");
  await page.getByLabel("Senha", { exact: true }).fill("Cliente-password-123!");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar minha conta grátis" }).click();
  await page.waitForURL("**/app");
  await page
    .getByRole("heading", { name: /Vamos criar algo bonito, Cliente/ })
    .waitFor();
  await page.goto(base + "/app/artes");
  await page.locator(".template-picker button").first().waitFor();
  assert.equal(await page.locator(".template-picker button").count(), 3);
  await page.getByRole("button", { name: "Liberar campanhas salvas" }).click();
  await page.waitForURL("**/app/pacotes");
  await page.goto(base + "/app/admin");
  await page.getByRole("heading", { name: "Área restrita" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Browser checks passed: landing, 4 widths, login, registration, PNG export, campaigns, text fallback, calendar persistence, margin, admin settings, 9 mobile routes and access protection.",
  );
} finally {
  await browser?.close();
  child.kill("SIGTERM");
  await new Promise((r) => child.on("exit", r));
  rmSync(temp, { recursive: true, force: true });
}
