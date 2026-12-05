import { NextResponse } from 'next/server';

/**
 * التحقق من أن القيمة نصية صريحة (لمنع حقن كائنات NoSQL مثل {$ne: null})
 */
export function asPlainString(value) {
  if (typeof value !== 'string') return '';
  return value;
}

/**
 * تنظيف النصوص من محارف التحكم وعلامات HTML لمنع XSS
 */
export function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * تهريب محارف التعابير النمطية قبل تمرير نص البحث إلى MongoDB $regex
 */
export function escapeRegex(text = '') {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * سياسة كلمة المرور وفق معايير OWASP: 8 أحرف على الأقل وتحتوي على حرف ورقم
 */
export function validateStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'يجب ألا تقل كلمة المرور عن 8 أحرف.';
  }
  if (password.length > 128) {
    return 'كلمة المرور طويلة للغاية.';
  }
  if (!/[a-zA-Z\u0600-\u06FF]/.test(password) || !/[0-9]/.test(password)) {
    return 'يجب أن تحتوي كلمة المرور على حروف وأرقام معاً.';
  }
  return null;
}

/**
 * استخراج عنوان IP الخاص بالعميل للحد من المحاولات وتسجيل التدقيق
 */
export function getClientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

/**
 * حماية CSRF عبر التحقق من تطابق Origin / Referer مع Host للطلبات المعدّلة للحالة
 */
export function verifySameOrigin(request) {
  const method = request.method?.toUpperCase();
  if (!method || ['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return null;
  }

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (!host) return null;

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return NextResponse.json(
          { error: 'تم رفض الطلب لأسباب أمنية.' },
          { status: 403 }
        );
      }
      return null;
    } catch {
      return NextResponse.json(
        { error: 'مصدر الطلب غير صالح.' },
        { status: 403 }
      );
    }
  }

  if (referer) {
    try {
      const refererHost = new URL(referer).host;
      if (refererHost !== host) {
        return NextResponse.json(
          { error: 'تم رفض الطلب لأسباب أمنية.' },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: 'مرجع الطلب غير صالح.' },
        { status: 403 }
      );
    }
  }

  return null;
}
