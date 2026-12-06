import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Order from '@/models/Order';
import '@/models/User';
import { asPlainString, getClientIp, verifySameOrigin } from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';

const ALLOWED_STATUSES = [
  'new',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

export async function PATCH(request, context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'الطلب غير موجود.' }, { status: 404 });
    }

    const body = await request.json();
    const status = asPlainString(body.status).trim();
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'حالة غير صالحة.' }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: 'after' }
    )
      .populate('userId', 'fullName phone')
      .lean();

    if (!order) {
      return NextResponse.json({ error: 'الطلب غير موجود.' }, { status: 404 });
    }

    await logAuditEvent({
      action: 'ORDER_STATUS_CHANGED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'Order',
      targetId: order._id,
      details: `تحديث حالة الطلب ${order.orderNumber} إلى ${status}`,
      ip: getClientIp(request),
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error('PATCH /api/admin/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'تعذر تحديث حالة الطلب.' },
      { status: 500 }
    );
  }
}
