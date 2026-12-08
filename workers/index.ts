import dotenv from 'dotenv';
import IORedis from 'ioredis';
import mongoose from 'mongoose';
import path from 'path';
import { startAiIndexWorker } from './ai';
import { startNotificationWorker } from './notifications';
import { startOrderMonitorWorker } from './orders';

dotenv.config({ path: path.resolve(process.cwd(), '../backend/.env') });

async function bootWorkers() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/raas';
  await mongoose.connect(mongoUri);

  let redisConn: IORedis | null = null;
  if (process.env.REDIS_URL) {
    redisConn = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
    console.log('[Workers] Redis/BullMQ mode active.');
  } else {
    console.log('[Workers] REDIS_URL not set — running in-process development fallback.');
  }

  await Promise.all([
    startAiIndexWorker(redisConn),
    startNotificationWorker(redisConn),
    startOrderMonitorWorker(redisConn),
  ]);

  if (!redisConn) {
    // Periodic in-process heartbeat every 2 minutes
    setInterval(async () => {
      await startOrderMonitorWorker(null);
    }, 120_000);
  }
}

bootWorkers().catch((err) => {
  console.error('[Workers] Fatal error:', err);
  process.exit(1);
});
