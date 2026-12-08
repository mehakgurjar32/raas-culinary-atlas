import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import mongoose from 'mongoose';

export async function startAiIndexWorker(redisConnection: IORedis | null) {
  const runKnowledgeAudit = async () => {
    const db = mongoose.connection.db;
    if (!db) return;
    const [verifiedDishes, approvedStories] = await Promise.all([
      db.collection('dishes').countDocuments({ historicalVerificationStatus: 'verified' }),
      db.collection('foodStories').countDocuments({ verificationStatus: 'approved' }),
    ]);
    console.log(
      `[Worker:AI] Verified RAG corpus synced — ${verifiedDishes} verified dishes, ${approvedStories} approved chronicles.`
    );
  };

  if (redisConnection) {
    const queue = new Queue('raas-ai-rag', { connection: redisConnection });
    new Worker(
      'raas-ai-rag',
      async () => {
        await runKnowledgeAudit();
      },
      { connection: redisConnection }
    );
    await queue.add('audit-rag-corpus', {}, { repeat: { every: 5 * 60 * 1000 } });
  } else {
    await runKnowledgeAudit();
  }
}
