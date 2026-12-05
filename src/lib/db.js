import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('يرجى تحديد متغير MONGODB_URI داخل ملف .env.local');
}

// تفعيل حماية Mongoose المدمجة ضد حقن استعلامات NoSQL
mongoose.set('sanitizeFilter', true);

/**
 * تخزين مؤقت للاتصال في global لتجنب فتح اتصالات متكررة أثناء التطوير (Hot Reload)
 */
let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
