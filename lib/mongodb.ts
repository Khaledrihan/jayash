import mongoose from 'mongoose';
import { getMongoDBStatus } from './mongodb-config';

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongoose: MongooseCache | undefined;
}

// MongoDB Connection Configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/alkadyy-dev';

// Connection status
const status = getMongoDBStatus();

if (!process.env.MONGODB_URI) {
  console.log('ℹ️  MongoDB: Using default local connection');
  console.log('💡 To set up MongoDB:');
  console.log('   📍 Local: Install MongoDB Community Server');
  console.log('   ☁️  Cloud: MongoDB Atlas (free tier available)');
  console.log('   📝 Update .env.local with: MONGODB_URI=your_connection_string');
} else {
  console.log(`✅ MongoDB: ${status.isAtlas ? 'Atlas (Cloud)' : 'Local'} connection configured`);
}

// Show current status
if (status.fallbackActive) {
  console.log('📁 Fallback: JSON files will be used if MongoDB unavailable');
}

const cached: MongooseCache = global.mongoose || { conn: null, promise: null };

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // ✅ OPTIMIZED: Enhanced connection pool settings for better performance
    const opts = {
      bufferCommands: false,
      maxPoolSize: 50, // ✅ Increased connection pool for high traffic
      minPoolSize: 10, // ✅ More minimum connections to reduce cold starts
      serverSelectionTimeoutMS: 5000, // ✅ Increased for reliability
      socketTimeoutMS: 45000, // ✅ Longer socket timeout for large queries
      connectTimeoutMS: 10000, // ✅ More time for initial connection
      family: 4, // Use IPv4, skip trying IPv6
      maxIdleTimeMS: 60000, // ✅ Keep connections idle longer
      waitQueueTimeoutMS: 5000, // ✅ More time for queue operations
      retryWrites: true, // 🚀 RELIABILITY: Retry failed writes
      w: 'majority' as const, // 🚀 PERFORMANCE: Write concern for speed
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
      console.log('✅ MongoDB connected successfully');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB connection error:', e);
    throw e;
  }

  return cached.conn;
}

export default dbConnect; 