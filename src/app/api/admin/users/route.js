import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import User from '@/models/User';
import Order from '@/models/Order';

export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = String(searchParams.get('q') || '').trim();
    const status = String(searchParams.get('status') || '').trim();

    const filter = { role: 'customer' };
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
      ];
    }

    const [customers, orderAgg] = await Promise.all([
      User.find(filter)
        .select('fullName phone defaultAddress status createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate([
        {
          $group: {
            _id: '$userId',
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [{ $ne: ['$status', 'cancelled'] }, '$totalAmount', 0],
              },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(
      orderAgg.map((row) => [
        row._id?.toString(),
        { orderCount: row.orderCount, totalSpent: row.totalSpent },
      ])
    );

    const users = customers.map((c) => {
      const st = statsMap.get(c._id.toString()) || {
        orderCount: 0,
        totalSpent: 0,
      };
      return {
        ...c,
        orderCount: st.orderCount,
        totalSpent: st.totalSpent,
      };
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('GET /api/admin/users error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل المستخدمين' },
      { status: 500 }
    );
  }
}
