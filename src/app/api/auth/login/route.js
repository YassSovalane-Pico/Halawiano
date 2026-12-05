import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  createSessionResponse,
  normalizePhone,
  verifyPassword,
} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || '');

    if (!phone || !password) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم الموبايل وكلمة المرور' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ phone });

    if (!user) {
      return NextResponse.json(
        { error: 'رقم الموبايل أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    if (user.status === 'blocked') {
      return NextResponse.json(
        { error: 'تم إيقاف هذا الحساب من قِبل الإدارة' },
        { status: 403 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: 'رقم الموبايل أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    return createSessionResponse(user, 200);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تسجيل الدخول' },
      { status: 500 }
    );
  }
}
