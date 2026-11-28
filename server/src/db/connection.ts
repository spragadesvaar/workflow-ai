import mongoose from 'mongoose';
import { config } from '../config/index.js';

let mongod: any = null;

export async function connectDatabase(): Promise<void> {
  try {
    let uri = config.mongoUri;

    if (!uri) {
      console.log('⚡ No MONGODB_URI provided. Initializing embedded high-performance MongoDB instance...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      console.log(`✅ Embedded MongoDB initialized at: ${uri}`);
    } else {
      console.log(`Connecting to MongoDB at: ${uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@')}`);
    }

    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB successfully.');
  } catch (err: any) {
    console.error('❌ MongoDB Connection Error:', err);
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
}
