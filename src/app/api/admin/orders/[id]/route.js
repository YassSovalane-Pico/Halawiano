import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Order from '@/models/Order';
import '@/models/User';

const ALLOWED_STATUSES = [
  'new',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'الطلب غير موجود' }, { status: 404 });
    }

    const body = await request.json();
    const status = String(body.status || '');
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'حالة غير صالحة' }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate('userId', 'fullName phone')
      .lean();

    if (!order) {
      return NextResponse.json({ error: 'الطلب غير موجود' }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('PATCH /api/admin/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'تعذر تحديث حالة الطلب' },
      { status: 500 }
    );
  }
}
