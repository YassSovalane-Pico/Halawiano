import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  createSessionResponse,
  hashPassword,
  normalizePhone,
} from '@/lib/auth';
import {
  asPlainString,
  getClientIp,
  sanitizeText,
  validateStrongPassword,
  verifySameOrigin,
} from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `register:${ip}`,
    limit: 6,
    windowMs: 60 * 60 * 1000,
  });
  if (!rate.allowed) {
    await logAuditEvent({
      action: 'RATE_LIMIT_EXCEEDED',
      targetType: 'Auth',
      details: 'تجاوز حد محاولات إنشاء الحساب',
      ip,
    });
    return rate.response;
  }

  try {
    const body = await request.json();
    const fullName = sanitizeText(asPlainString(body.fullName), 80);
    const phone = normalizePhone(asPlainString(body.phone));
    const password = asPlainString(body.password);
    const defaultAddress = sanitizeText(asPlainString(body.defaultAddress), 250);

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'يرجى إدخال الاسم الكامل (حرفان على الأقل).' },
        { status: 400 }
      );
    }

    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم هاتف صحيح.' },
        { status: 400 }
      );
    }

    const passwordError = validateStrongPassword(password);
    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ phone }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'رقم الهاتف مسجل مسبقاً، يرجى تسجيل الدخول.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      fullName,
      phone,
      passwordHash,
      defaultAddress,
      role: 'customer',
      status: 'active',
    });

    await logAuditEvent({
      action: 'USER_REGISTERED',
      actorId: user._id,
      actorRole: 'customer',
      targetType: 'User',
      targetId: user._id,
      details: `تسجيل عميل جديد: ${phone}`,
      ip,
    });

    return createSessionResponse(user, 201);
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'تعذر إتمام التسجيل في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
