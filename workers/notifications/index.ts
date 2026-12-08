import { Job, Worker } from 'bullmq';
import IORedis from 'ioredis';
import mongoose from 'mongoose';

export async function startNotificationWorker(redisConnection: IORedis | null) {
  const checkUnread = async () => {
    const db = mongoose.connection.db;
    if (!db) return;
    const unread = await db.collection('notifications').countDocuments({ read: false });
    console.log(`[Worker:Notifications] Active unread notifications in MongoDB: ${unread}`);
  };

  if (redisConnection) {
    new Worker(
      'raas-notifications',
      async (job: Job) => {
        console.log('[Worker:Notifications] Dispatched notification job:', job.id, job.data);
      },
      { connection: redisConnection }
    );
  }
  await checkUnread();
}
