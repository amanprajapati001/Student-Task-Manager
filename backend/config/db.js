import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PERSISTENT_DB_PATH = path.resolve(__dirname, '../.mongodb-data');

let localMongoInstance = null;

const setupGracefulShutdown = () => {
  const cleanup = async () => {
    try {
      await mongoose.disconnect();
      if (localMongoInstance) {
        await localMongoInstance.stop();
        localMongoInstance = null;
      }
    } catch {
      // ignore cleanup errors on exit
    }
  };

  process.once('SIGINT', async () => {
    await cleanup();
    process.exit(0);
  });

  process.once('SIGTERM', async () => {
    await cleanup();
    process.exit(0);
  });

  process.once('SIGUSR2', async () => {
    await cleanup();
    process.kill(process.pid, 'SIGUSR2');
  });
};

const connectDB = async (uri = process.env.MONGO_URI) => {
  if (uri) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 2000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
    }
  }

  // Start persistent local MongoDB engine (wiredTiger) on port 27017
  fs.mkdirSync(PERSISTENT_DB_PATH, { recursive: true });
  const { MongoMemoryServer } = await import('mongodb-memory-server');

  try {
    localMongoInstance = await MongoMemoryServer.create({
      instance: {
        port: 27017,
        dbPath: PERSISTENT_DB_PATH,
        storageEngine: 'wiredTiger',
      },
    });
    const conn = await mongoose.connect(localMongoInstance.getUri());
    setupGracefulShutdown();
    console.log(`MongoDB connected (Persistent Local Storage): ${conn.connection.host}`);
    return conn;
  } catch {
    // Fallback if port/dbPath is temporarily locked by a previous process
    localMongoInstance = await MongoMemoryServer.create();
    const conn = await mongoose.connect(localMongoInstance.getUri());
    setupGracefulShutdown();
    console.log(`MongoDB connected (Development Instance): ${conn.connection.host}`);
    return conn;
  }
};

export default connectDB;
