import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  createSessionResponse,
  hashPassword,
  normalizePhone,
} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || '').trim();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || '');
    const defaultAddress = String(body.defaultAddress || '').trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'يرجى إدخال الاسم بالكامل (حرفين على الأقل)' },
        { status: 400 }
      );
    }

    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم موبايل صحيح' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ phone });
    if (existing) {
      return NextResponse.json(
        { error: 'رقم الموبايل مسجل بالفعل، يمكنك تسجيل الدخول مباشرة' },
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

    return createSessionResponse(user, 201);
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء الحساب، يرجى المحاولة مرة أخرى' },
      { status: 500 }
    );
  }
}
