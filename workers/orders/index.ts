import { Job, Worker } from 'bullmq';
import IORedis from 'ioredis';
import mongoose from 'mongoose';

export async function startOrderMonitorWorker(redisConnection: IORedis | null) {
  const auditActiveOrders = async () => {
    const db = mongoose.connection.db;
    if (!db) return;
    const active = await db.collection('orders').countDocuments({
      status: { $in: ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'] },
    });
    console.log(`[Worker:Orders] Active kitchen/delivery orders monitored: ${active}`);
  };

  if (redisConnection) {
    new Worker(
      'raas-orders',
      async (job: Job) => {
        console.log('[Worker:Orders] Processed order lifecycle job:', job.id, job.data);
      },
      { connection: redisConnection }
    );
  }
  await auditActiveOrders();
}
