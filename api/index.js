import { bootstrap, createApp } from '../server/app.js';

await bootstrap();
const app = createApp();

export default app;
