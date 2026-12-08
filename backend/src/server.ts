import http from 'http';
import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { initSocketServer } from './socket';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();
  const server = http.createServer(app);
  initSocketServer(server);

  server.listen(env.port, () => {
    console.log(`[RAAS API] Listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[RAAS API] Fatal startup error:', err);
  process.exit(1);
});
