import { SignJWT, jwtVerify } from 'jose';

export const AUTH_COOKIE_NAME = 'halawiano_token';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('يرجى تحديد متغير JWT_SECRET داخل ملف .env.local');
  }
  return new TextEncoder().encode(secret);
}

/**
 * إنشاء JWT Token صالح لمدة 7 أيام
 * هذا الملف متوافق مع Edge Middleware و Node.js
 */
export async function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

/**
 * التحقق من صلاحية الـ Token وقراءة محتواه
 */
export async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch {
    return null;
  }
}
