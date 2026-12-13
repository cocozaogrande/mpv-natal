import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  randomBytes,
  scrypt as scryptCb,
  timingSafeEqual,
  createCipheriv,
  createDecipheriv,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
process.umask(0o077);
export const dataDir = path.resolve(
  process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/ceia-data" : ".data"),
);
mkdirSync(dataDir, { recursive: true, mode: 0o700 });
export const db = new DatabaseSync(path.join(dataDir, "app.db"));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,password TEXT NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'user',created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS verifications(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS resets(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS campaigns(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,name TEXT NOT NULL,data TEXT NOT NULL,created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,email TEXT NOT NULL,plan TEXT NOT NULL,status TEXT NOT NULL,updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS grants(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,plan TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS usage(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(user_id,day));
CREATE TABLE IF NOT EXISTS checklist(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,PRIMARY KEY(user_id,day));
CREATE TABLE IF NOT EXISTS recipe_state(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,recipe_id TEXT NOT NULL,favorite INTEGER NOT NULL DEFAULT 0,in_menu INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(user_id,recipe_id));
CREATE TABLE IF NOT EXISTS shopping_checks(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,item_key TEXT NOT NULL,PRIMARY KEY(user_id,item_key));
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor TEXT NOT NULL,event TEXT NOT NULL,created INTEGER NOT NULL);
`);
if (
  !db
    .prepare("PRAGMA table_info(users)")
    .all()
    .some((c) => c.name === "email_verified")
)
  db.exec(
    "ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0",
  );
const keyPath = path.join(dataDir, "encryption.key");
if (!process.env.ENCRYPTION_KEY && !existsSync(keyPath))
  writeFileSync(keyPath, randomBytes(32).toString("hex"), { mode: 0o600 });
const key = Buffer.from(
  process.env.ENCRYPTION_KEY || readFileSync(keyPath, "utf8").trim(),
  "hex",
);
if (key.length !== 32)
  throw Error("ENCRYPTION_KEY precisa ter 64 caracteres hexadecimais.");
export function encrypt(value) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key, iv);
  return Buffer.concat([
    iv,
    cipher.update(value, "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}
export function decrypt(value) {
  const b = Buffer.from(value, "base64"),
    dec = createDecipheriv("aes-256-gcm", key, b.subarray(0, 12));
  dec.setAuthTag(b.subarray(-16));
  return Buffer.concat([dec.update(b.subarray(12, -16)), dec.final()]).toString(
    "utf8",
  );
}
export const getSetting = (key) => {
  const r = db.prepare("SELECT value FROM settings WHERE key=?").get(key);
  return r ? r.value : "";
};
export const putSetting = (key, value) =>
  db
    .prepare(
      "INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    )
    .run(key, value);
export const hashToken = (t) => createHash("sha256").update(t).digest("hex");
export const audit = (actor, event) =>
  db
    .prepare("INSERT INTO audit(actor,event,created) VALUES(?,?,?)")
    .run(actor, event, Date.now());
const scrypt = promisify(scryptCb);
export async function hashPassword(p) {
  const salt = randomBytes(16).toString("hex"),
    hash = await scrypt(p, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}
export async function verifyPassword(p, stored) {
  const [salt, hex] = stored.split(":");
  const got = await scrypt(p, salt, 64);
  return timingSafeEqual(got, Buffer.from(hex, "hex"));
}
export function entitlement(u) {
  if (u.role === "admin") return "completo";
  const g = db
    .prepare("SELECT plan FROM grants WHERE user_id=? AND expires>?")
    .get(u.id, Date.now());
  const orders = u.email_verified
    ? db
        .prepare(
          "SELECT plan FROM orders WHERE email=? AND status='paid' AND updated>?",
        )
        .all(u.email, Date.now() - 365 * 86400000)
    : [];
  const p = [g?.plan, ...orders.map((o) => o.plan)];
  return p.includes("completo")
    ? "completo"
    : p.includes("essencial")
      ? "essencial"
      : "free";
}
