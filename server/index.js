import "node:process";
import { bootstrap, createApp } from "./app.js";
import { db } from "./db.js";
await bootstrap();
const app = createApp();
const server = app.listen(Number(process.env.PORT || 3000), "0.0.0.0", () =>
  console.log(
    `Vitrine de Natal disponível na porta ${process.env.PORT || 3000}. Credenciais iniciais em .data/admin-access.txt quando geradas automaticamente.`,
  ),
);
const cleanup = setInterval(() => {
  db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
  db.prepare("DELETE FROM resets WHERE expires<?").run(Date.now());
  db.prepare("DELETE FROM usage WHERE day<?").run(
    new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
  );
}, 3600000);
cleanup.unref();
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () =>
    server.close(() => {
      db.close();
      process.exit(0);
    }),
  );
