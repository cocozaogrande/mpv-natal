import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
const temp = mkdtempSync(path.join(tmpdir(), "ceia-vercel-test-"));
process.env.DATA_DIR = temp;
process.env.VERCEL = "1";
const { createApp } = await import("../server/app.js");
const { db } = await import("../server/db.js");
const app = createApp();
after(() => {
  db.close();
  rmSync(temp, { recursive: true, force: true });
});
test("Vercel demo exposes only the free recipe preview and identifies demo mode", async () => {
  const config = await request(app).get("/api/config").expect(200);
  assert.equal(config.body.demoMode, true);
  assert.equal(config.body.aiConfigured, false);
  const catalog = await request(app).get("/api/recipes").expect(200);
  assert.equal(catalog.body.recipes.length, 5);
  assert.equal(catalog.body.total, 500);
  assert.equal(catalog.body.preview, true);
  await request(app).post("/api/chef").send({ question: "teste" }).expect(503);
});
