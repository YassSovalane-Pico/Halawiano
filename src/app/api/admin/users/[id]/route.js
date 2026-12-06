import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { invalidateUserSessionCache, requireAdmin } from '@/lib/auth';
import User from '@/models/User';
import { asPlainString, getClientIp, verifySameOrigin } from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';

export async function PATCH(request, context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المستخدم غير موجود.' }, { status: 404 });
    }

    const body = await request.json();
    const status = asPlainString(body.status).trim();
    if (!['active', 'blocked'].includes(status)) {
      return NextResponse.json({ error: 'حالة غير صالحة.' }, { status: 400 });
    }

    await connectDB();
    const target = await User.findById(id);
    if (!target) {
      return NextResponse.json({ error: 'المستخدم غير موجود.' }, { status: 404 });
    }
    if (target.role === 'admin') {
      return NextResponse.json(
        { error: 'لا يمكن إيقاف حساب المدير.' },
        { status: 400 }
      );
    }

    target.status = status;
    await target.save();
    invalidateUserSessionCache(target._id);

    await logAuditEvent({
      action: 'USER_STATUS_CHANGED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'User',
      targetId: target._id,
      details: `تغيير حالة العميل ${target.phone} إلى ${status}`,
      ip: getClientIp(request),
    });

    return NextResponse.json({
      user: {
        _id: target._id,
        fullName: target.fullName,
        phone: target.phone,
        status: target.status,
      },
    });
  } catch (error) {
    console.error('PATCH /api/admin/users/[id] error:', error);
    return NextResponse.json(
      { error: 'تعذر تحديث حالة المستخدم.' },
      { status: 500 }
    );
  }
}
