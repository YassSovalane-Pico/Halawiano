import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  createSessionResponse,
  normalizePhone,
  verifyPassword,
} from '@/lib/auth';
import {
  asPlainString,
  getClientIp,
  verifySameOrigin,
} from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const phone = normalizePhone(asPlainString(body.phone));
    const password = asPlainString(body.password);

    const rate = checkRateLimit({
      key: `login:${ip}:${phone || 'unknown'}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      await logAuditEvent({
        action: 'RATE_LIMIT_EXCEEDED',
        targetType: 'Auth',
        details: `تجاوز حد محاولات الدخول للرقم: ${phone}`,
        ip,
      });
      return rate.response;
    }

    if (!phone || !password) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم الهاتف وكلمة المرور.' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ phone });

    if (!user) {
      await logAuditEvent({
        action: 'LOGIN_FAILED',
        targetType: 'Auth',
        details: `محاولة دخول برقم غير مسجل: ${phone}`,
        ip,
      });
      return NextResponse.json(
        { error: 'بيانات الدخول غير صحيحة.' },
        { status: 401 }
      );
    }

    if (user.status === 'blocked') {
      await logAuditEvent({
        action: 'LOGIN_FAILED',
        actorId: user._id,
        actorRole: user.role,
        targetType: 'User',
        targetId: user._id,
        details: `محاولة دخول لحساب موقوف: ${phone}`,
        ip,
      });
      return NextResponse.json(
        { error: 'تم إيقاف هذا الحساب من قِبل الإدارة.' },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      await logAuditEvent({
        action: 'LOGIN_FAILED',
        actorId: user._id,
        actorRole: user.role,
        targetType: 'User',
        targetId: user._id,
        details: `كلمة مرور غير صحيحة للرقم: ${phone}`,
        ip,
      });
      return NextResponse.json(
        { error: 'بيانات الدخول غير صحيحة.' },
        { status: 401 }
      );
    }

    await logAuditEvent({
      action: 'LOGIN_SUCCESS',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'User',
      targetId: user._id,
      details: `تسجيل دخول ناجح (${user.role})`,
      ip,
    });

    return createSessionResponse(user, 200);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'تعذر تسجيل الدخول في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
