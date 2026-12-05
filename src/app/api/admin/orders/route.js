import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Order from '@/models/Order';
import '@/models/User';

export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = String(searchParams.get('status') || '').trim();

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('userId', 'fullName phone')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('GET /api/admin/orders error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل الطلبات' },
      { status: 500 }
    );
  }
}
