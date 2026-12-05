import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  hashPassword,
  requireUser,
  sanitizeUser,
  verifyPassword,
} from '@/lib/auth';

export async function PATCH(request) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const fullName = String(body.fullName || '').trim();
    const defaultAddress = String(body.defaultAddress || '').trim();
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'الاسم يجب أن يكون حرفين على الأقل' },
        { status: 400 }
      );
    }

    await connectDB();
    const dbUser = await User.findById(user._id);
    if (!dbUser) {
      return NextResponse.json({ error: 'الحساب غير موجود' }, { status: 404 });
    }

    dbUser.fullName = fullName;
    dbUser.defaultAddress = defaultAddress;

    if (newPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' },
          { status: 400 }
        );
      }
      const isValid = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: 'كلمة المرور الحالية غير صحيحة' },
          { status: 400 }
        );
      }
      dbUser.passwordHash = await hashPassword(newPassword);
    }

    await dbUser.save();
    return NextResponse.json({ user: sanitizeUser(dbUser) });
  } catch (error) {
    console.error('PATCH /api/profile error:', error);
    return NextResponse.json(
      { error: 'تعذر تحديث البيانات' },
      { status: 500 }
    );
  }
}
