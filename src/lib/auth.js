import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { connectDB } from './db';
import User from '@/models/User';
import { AUTH_COOKIE_NAME, signToken, verifyToken } from './jwt';

/**
 * توحيد صيغة رقم الموبايل بإزالة المسافات والرموز الزائدة
 */
export function normalizePhone(phone = '') {
  return String(phone).trim().replace(/[\s\-()]/g, '');
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    phone: user.phone,
    defaultAddress: user.defaultAddress || '',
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

  await connectDB();
  const user = await User.findById(payload.userId).lean();
  if (!user || user.status === 'blocked') {
    return null;
  }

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
