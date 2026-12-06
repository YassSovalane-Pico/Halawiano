import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('يرجى تحديد متغير MONGODB_URI داخل ملف .env.local');
}

// ملاحظة أمنية: يتم التحقق من كل مدخلات المستخدم وتنظيفها صراحةً عبر src/lib/security.js
// قبل تمرير أي استعلام إلى MongoDB لمنع هجمات NoSQL Injection دون تعطيل مشغلات الخادم مثل $in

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
        maxPoolSize: 50,
        minPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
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
