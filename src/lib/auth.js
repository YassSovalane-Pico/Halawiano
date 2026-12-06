import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { connectDB } from './db';
import { signLocationToken } from './location';
import User from '@/models/User';
import { AUTH_COOKIE_NAME, signToken, verifyToken } from './jwt';

const SCRYPT_PREFIX = 'scrypt$';
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
const SESSION_CACHE_TTL_MS = 5000;
const SESSION_CACHE_MAX_SIZE = 2000;

const sessionUserCache = global.halawianoSessionUserCache || new Map();
global.halawianoSessionUserCache = sessionUserCache;

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, SCRYPT_PARAMS, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

/**
 * توحيد صيغة رقم الموبايل بإزالة المسافات والرموز الزائدة
 */
export function normalizePhone(phone = '') {
  return String(phone).trim().replace(/[\s\-()]/g, '');
}

/**
 * تجزئة كلمة المرور باستخدام Node.js crypto.scrypt (يعمل في libuv threadpool دون حجب Event Loop)
 */
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scryptAsync(password, salt);
  return `${SCRYPT_PREFIX}${salt}$${derivedKey.toString('hex')}`;
}

export function isLegacyBcryptHash(passwordHash = '') {
  return typeof passwordHash === 'string' && passwordHash.startsWith('$2');
}

export async function verifyPassword(password, passwordHash) {
  if (!password || !passwordHash || typeof passwordHash !== 'string') {
    return false;
  }

  if (passwordHash.startsWith(SCRYPT_PREFIX)) {
    const parts = passwordHash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    if (!salt || !expectedHex) return false;
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const derivedBuf = await scryptAsync(password, salt);
    if (expectedBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, derivedBuf);
  }

  // توافق رجعي مع كلمات المرور المجزأة سابقاً عبر bcryptjs
  return bcrypt.compare(password, passwordHash);
}

export function invalidateUserSessionCache(userId) {
  if (!userId) return;
  sessionUserCache.delete(String(userId));
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    phone: user.phone,
    defaultAddress: user.defaultAddress || '',
    defaultLat: user.defaultLat ?? null,
    defaultLng: user.defaultLng ?? null,
    defaultAddressVerified: Boolean(user.defaultAddressVerified),
    defaultLocationToken:
      user.defaultAddressVerified &&
      Number.isFinite(Number(user.defaultLat)) &&
      Number.isFinite(Number(user.defaultLng)) &&
      user.defaultAddress
        ? signLocationToken({
            lat: user.defaultLat,
            lng: user.defaultLng,
            formattedAddress: user.defaultAddress,
          })
        : '',
    avatar: user.avatar || '',
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

export function attachAuthCookie(response, token) {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 أيام
  });
  return response;
}

export function clearAuthCookie(response) {
  response.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

export async function createSessionResponse(user, status = 200) {
  const token = await signToken({
    userId: user._id.toString(),
    role: user.role,
  });
  const response = NextResponse.json({ user: sanitizeUser(user) }, { status });
  return attachAuthCookie(response, token);
}

/**
 * جلب بيانات المستخدم الحالي من قاعدة البيانات للتأكد من أنه ما زال نشطاً وغير محظور
 */
export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload?.userId) return null;

  const cacheKey = String(payload.userId);
  const now = Date.now();
  const cached = sessionUserCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.user;
  }

  await connectDB();
  const user = await User.findById(payload.userId)
    .select('fullName phone defaultAddress defaultLat defaultLng defaultAddressVerified avatar role status createdAt')
    .lean();
  if (!user || user.status === 'blocked') {
    sessionUserCache.delete(cacheKey);
    return null;
  }

  if (sessionUserCache.size >= SESSION_CACHE_MAX_SIZE) {
    const oldestKey = sessionUserCache.keys().next().value;
    if (oldestKey) sessionUserCache.delete(oldestKey);
  }
  sessionUserCache.set(cacheKey, {
    user,
    expiresAt: now + SESSION_CACHE_TTL_MS,
  });

  return user;
}

/**
 * التحقق من تسجيل الدخول داخل الـ API Routes
 */
export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: 'يرجى تسجيل الدخول أولاً' },
        { status: 401 }
      ),
    };
  }
  return { user, errorResponse: null };
}

/**
 * التحقق من صلاحية الأدمن داخل الـ API Routes
 */
export async function requireAdmin() {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return { user: null, errorResponse };

  if (user.role !== 'admin') {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: 'غير مصرح لك بالوصول إلى لوحة التحكم' },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}
