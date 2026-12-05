import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  hashPassword,
  requireUser,
  sanitizeUser,
  verifyPassword,
} from '@/lib/auth';
import {
  asPlainString,
  sanitizeText,
  validateStrongPassword,
  verifySameOrigin,
} from '@/lib/security';

export async function PATCH(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const fullName = sanitizeText(asPlainString(body.fullName), 80);
    const defaultAddress = sanitizeText(asPlainString(body.defaultAddress), 250);
    const currentPassword = asPlainString(body.currentPassword);
    const newPassword = asPlainString(body.newPassword);

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'يجب ألا يقل الاسم عن حرفين.' },
        { status: 400 }
      );
    }

    await connectDB();
    const dbUser = await User.findById(user._id);
    if (!dbUser) {
      return NextResponse.json({ error: 'الحساب غير موجود.' }, { status: 404 });
    }

    dbUser.fullName = fullName;
    dbUser.defaultAddress = defaultAddress;

    if (newPassword) {
      const passwordError = validateStrongPassword(newPassword);
      if (passwordError) {
        return NextResponse.json({ error: passwordError }, { status: 400 });
      }
      const isValid = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: 'كلمة المرور الحالية غير صحيحة.' },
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
      { error: 'تعذر تحديث البيانات في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
