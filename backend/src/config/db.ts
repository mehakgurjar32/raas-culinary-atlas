import mongoose, { ClientSession } from 'mongoose';
import { env } from './env';

let supportsTransactions = false;

export function isTransactionSupported(): boolean {
  return supportsTransactions;
}

export async function connectDatabase(uri = env.mongodbUri): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    const admin = conn.connection.db?.admin();
    if (admin) {
      const hello = await admin.command({ hello: 1 });
      supportsTransactions = Boolean(hello.setName || hello.msg === 'isdbgrid');
    }
  } catch {
    supportsTransactions = false;
  }

  console.log(
    `[MongoDB] Connected (${conn.connection.host}/${conn.connection.name}) | Transactions & ChangeStreams: ${
      supportsTransactions ? 'enabled (ReplicaSet/Atlas)' : 'standalone fallback mode'
    }`
  );
  return conn;
}

/**
 * Executes work inside a MongoDB ACID transaction when connected to a replica set or Atlas,
 * or falls back cleanly on standalone local MongoDB without throwing TransactionNumbers error.
 */
export async function withOptionalTransaction<T>(
  work: (session: ClientSession | null) => Promise<T>
): Promise<T> {
  if (!supportsTransactions) {
    return work(null);
  }
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
