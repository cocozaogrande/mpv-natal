import { bootstrap, createApp } from "../server/app.js";

if (!process.env.VERCEL) await bootstrap();
const app = createApp();

export default app;
