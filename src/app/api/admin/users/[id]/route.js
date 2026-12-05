import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import User from '@/models/User';

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المستخدم غير موجود' }, { status: 404 });
    }

    const body = await request.json();
    const status = String(body.status || '');
    if (!['active', 'blocked'].includes(status)) {
      return NextResponse.json({ error: 'حالة غير صالحة' }, { status: 400 });
    }

    await connectDB();
    const target = await User.findById(id);
    if (!target) {
      return NextResponse.json({ error: 'المستخدم غير موجود' }, { status: 404 });
    }
    if (target.role === 'admin') {
      return NextResponse.json(
        { error: 'لا يمكن حظر حساب الأدمن' },
        { status: 400 }
      );
    }

    target.status = status;
    await target.save();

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
      { error: 'تعذر تحديث حالة المستخدم' },
      { status: 500 }
    );
  }
}
