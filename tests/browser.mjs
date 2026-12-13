import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const temp = mkdtempSync(path.join(tmpdir(), "ceia-browser-"));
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
let demoChild;
try {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(base + "/api/health")).ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH === "bundled"
      ? {}
      : { executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" }),
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base);
  await page.getByRole("heading", { name: /Uma mesa/ }).waitFor();
  await page.screenshot({ path: "work/landing-desktop.png", fullPage: true });
  await page.getByRole("button", { name: "É uma assinatura?" }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "É uma assinatura?" })
      .getAttribute("aria-expanded"),
    "true",
  );
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `landing overflow at ${width}`,
    );
    if (width === 390)
      await page.screenshot({
        path: "work/landing-mobile.png",
        fullPage: true,
      });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/login");
  await page
    .getByLabel("E-mail", { exact: true })
    .fill("admin@browser.example");
  await page
    .getByLabel("Senha", { exact: true })
    .fill("Browser-test-password-123!");
  await page.getByRole("button", { name: "Entrar na minha ceia" }).click();
  await page.waitForURL("**/app");
  await page.getByRole("heading", { name: /Oi, Administrador!/ }).waitFor();
  assert.equal(await page.locator(".purchase-card").count(), 2);
  assert.equal(
    await page.getByRole("button", { name: /Link de compra em breve/ }).count(),
    2,
  );
  await page.screenshot({ path: "work/dashboard-desktop.png", fullPage: true });
  await page.goto(base + "/app/receitas");
  await page.getByText("50 receitas encontradas").waitFor();
  await page.getByRole("button", { name: "Sobremesas", exact: true }).click();
  await page.getByText("15 receitas encontradas").waitFor();
  await page.getByRole("button", { name: "Todas", exact: true }).click();
  await page
    .getByRole("link", { name: /Bruschetta de tomate e manjericão/ })
    .click();
  await page.waitForURL("**/app/receitas/01");
  await page
    .locator(".recipe-ingredients li")
    .first()
    .waitFor({ state: "attached" });
  await page
    .getByRole("heading", { name: "Bruschetta de tomate e manjericão" })
    .waitFor();
  assert.equal(await page.locator(".recipe-ingredients li").count(), 6);
  await page.getByRole("link", { name: "Perguntar ao assistente" }).click();
  assert.equal(
    await page.getByLabel("Receita de referência (opcional)").inputValue(),
    "01",
  );
  await page.goto(base + "/app/receitas/01");
  await page.getByRole("button", { name: "Adicionar à lista" }).click();
  await page
    .getByRole("status")
    .getByText("Receita adicionada à lista de compras.")
    .waitFor();
  await page.getByRole("button", { name: "Favoritar", exact: true }).click();
  await page
    .getByRole("status")
    .getByText("Receita salva nas favoritas.")
    .waitFor();
  await page.goto(base + "/app/compras");
  await page
    .getByRole("heading", { name: "Bruschetta de tomate e manjericão" })
    .waitFor();
  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/shopping-check") &&
        response.request().method() === "PUT" &&
        response.ok(),
    ),
    page.locator(".shopping-group input[type=checkbox]").first().check(),
  ]);
  await page.reload();
  await page.locator(".shopping-group input[type=checkbox]").first().waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector(".shopping-group input[type=checkbox]")?.checked,
  );
  assert.equal(
    await page
      .locator(".shopping-group input[type=checkbox]")
      .first()
      .isChecked(),
    true,
  );
  await page.goto(base + "/app/favoritos");
  await page.locator(".recipe-card").first().waitFor();
  assert.equal(await page.locator(".recipe-card").count(), 1);
  await page.goto(base + "/app/ia");
  await page.getByRole("heading", { name: /Pergunte. Adapte./ }).waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Perguntar ao assistente" })
      .isDisabled(),
    true,
  );
  await page.screenshot({ path: "work/assistant-desktop.png", fullPage: true });
  await page.goto(base + "/app/admin");
  await page
    .getByRole("button", { name: "Testar conexão com Gemini" })
    .waitFor();
  assert.equal(
    await page
      .getByRole("button", { name: "Testar conexão com Gemini" })
      .isDisabled(),
    true,
  );
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto(base + "/app/receitas");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "catalog mobile overflow",
  );
  await page.screenshot({ path: "work/catalog-mobile.png", fullPage: true });
  const buyer = await browser.newPage({
    viewport: { width: 390, height: 850 },
    reducedMotion: "reduce",
  });
  await buyer.goto(base + "/cadastro?plano=essencial");
  await buyer.getByPlaceholder("Como podemos te chamar?").fill("Pessoa Teste");
  await buyer
    .getByLabel("E-mail", { exact: true })
    .fill("pessoa@browser.example");
  await buyer
    .getByLabel("Senha", { exact: true })
    .fill("Pessoa-test-password-123!");
  await buyer.locator('input[type="checkbox"]').check();
  await buyer.getByRole("button", { name: "Criar minha conta grátis" }).click();
  await buyer.waitForURL("**/app/pacotes?plano=essencial");
  await buyer.goto(base + "/app/receitas");
  await buyer.getByText("5 receitas encontradas").waitFor();
  await buyer.close();
  demoChild = spawn(process.execPath, ["server/index.js"], {
    env: {
      ...process.env,
      VERCEL: "1",
      DATA_DIR: temp + "-demo",
      PORT: "3003",
      NODE_ENV: "test",
    },
    stdio: "pipe",
  });
  const demoBase = "http://127.0.0.1:3003";
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(demoBase + "/api/health")).ok) break;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  const demoPage = await browser.newPage();
  await demoPage.goto(demoBase + "/cadastro");
  await demoPage.waitForURL("**/login");
  await demoPage
    .getByRole("button", { name: "Entrar na demonstração completa" })
    .click();
  await demoPage.waitForURL("**/app");
  await demoPage.goto(demoBase + "/app/receitas");
  await demoPage.getByText("50 receitas encontradas").waitFor();
  await demoPage.close();
  assert.deepEqual(errors, []);
  console.log("Browser flows passed. Screenshots in work/.");
} finally {
  await browser?.close();
  child.kill("SIGTERM");
  demoChild?.kill("SIGTERM");
  rmSync(temp, { recursive: true, force: true });
  rmSync(temp + "-demo", { recursive: true, force: true });
}
