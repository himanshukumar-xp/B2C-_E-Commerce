const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let mongod = null;
let isConnecting = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (isConnecting) {
    while (isConnecting) {
      await new Promise(r => setTimeout(r, 100));
    }
    return mongoose.connection;
  }

  isConnecting = true;
  try {
    let mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri === 'embedded') {
      if (process.env.VERCEL) {
        throw new Error('MONGO_URI must be set to a real MongoDB connection string on Vercel (the embedded local database does not work in serverless).');
      }
      if (!mongod) {
        console.log('Initializing local embedded MongoDB engine...');
        const { MongoMemoryServer } = require('mongodb-memory-server');

        const dbDir = path.join(__dirname, '../data/db');
        if (!fs.existsSync(dbDir)) {
          fs.mkdirSync(dbDir, { recursive: true });
        }

        try {
          mongod = await MongoMemoryServer.create({
            instance: {
              dbPath: dbDir,
              storageEngine: 'wiredTiger',
            },
          });
          mongoUri = mongod.getUri();
          console.log(`Local persistent MongoDB engine running at: ${mongoUri}`);
        } catch (err) {
          console.log('ℹRunning in-memory local MongoDB engine...');
          mongod = await MongoMemoryServer.create();
          mongoUri = mongod.getUri();
          console.log(`Local MongoDB engine running at: ${mongoUri}`);
        }
      } else {
        mongoUri = mongod.getUri();
      }
    }

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      // Small pool: cheaper/faster cold starts on small hosts (Render free tier).
      maxPoolSize: 10,
      minPoolSize: 0,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isConnecting = false;
    return conn;
  } catch (error) {
    isConnecting = false;
    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongod) {
      await mongod.stop();
      mongod = null;
      console.log('Local MongoDB engine stopped.');
    }
  } catch (error) {
    console.error('Error disconnecting database:', error.message);
  }
};

module.exports = { connectDB, disconnectDB };
