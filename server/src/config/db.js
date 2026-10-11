/**
 * Official Native MongoDB Driver Connection Manager
 * Zero Mongoose. Native MongoClient pool singleton.
 */
const { MongoClient } = require('mongodb');
const config = require('./env');

let client = null;
let db = null;
let connectionState = {
  isConnected: false,
  error: null,
  databaseName: null
};

/**
 * Connect to MongoDB Atlas using the native driver
 */
async function connectDB() {
  if (!config.mongoUri) {
    connectionState.error = 'MONGODB_URI not provided. Running in offline/credential-pending mode.';
    console.warn(`[MongoDB Warning] ${connectionState.error}`);
    return null;
  }

  try {
    client = new MongoClient(config.mongoUri, {
      maxPoolSize: 20,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000
    });

    await client.connect();
    db = client.db(config.dbName);
    connectionState.isConnected = true;
    connectionState.databaseName = config.dbName;
    connectionState.error = null;

    console.log(`[MongoDB Connected] Native driver connected to database: ${config.dbName}`);
    return db;
  } catch (err) {
    connectionState.isConnected = false;
    connectionState.error = err.message;
    console.error(`[MongoDB Connection Error] Failed to connect: ${err.message}`);
    return null;
  }
}

/**
 * Get active native database instance
 */
function getDB() {
  if (!db) {
    throw new Error('Database not connected. Call connectDB() first or check MONGODB_URI.');
  }
  return db;
}

/**
 * Get active native MongoClient instance (for sessions & transactions)
 */
function getClient() {
  if (!client) {
    throw new Error('MongoClient instance not initialized.');
  }
  return client;
}

/**
 * Check active connection state
 */
function getConnectionState() {
  return { ...connectionState };
}

/**
 * Graceful close on shutdown
 */
async function closeDB() {
  if (client) {
    await client.close();
    connectionState.isConnected = false;
    console.log('[MongoDB Closed] Native driver client connection closed.');
  }
}

module.exports = {
  connectDB,
  getDB,
  getClient,
  getConnectionState,
  closeDB
};
