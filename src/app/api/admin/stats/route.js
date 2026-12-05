import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [
      totalCustomers,
      totalProducts,
      allOrders,
      topProducts,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.find().select('totalAmount status createdAt').lean(),
      Product.find()
        .sort({ soldCount: -1 })
        .limit(5)
        .select('name price soldCount isAvailable')
        .lean(),
    ]);

    let totalRevenue = 0;
    let todayRevenue = 0;
    let monthRevenue = 0;
    let activeOrdersCount = 0;

    const statusCounts = {
      new: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };

    // تجهيز مصفوفة آخر 7 أيام بالترتيب
    const dailyMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, {
        dateKey: key,
        label: d.toLocaleDateString('ar-EG', { weekday: 'short' }),
        revenue: 0,
        orders: 0,
      });
    }

    for (const order of allOrders) {
      if (statusCounts[order.status] !== undefined) {
        statusCounts[order.status] += 1;
      }

      if (['new', 'preparing', 'out_for_delivery'].includes(order.status)) {
        activeOrdersCount += 1;
      }

      if (order.status !== 'cancelled') {
        const amount = Number(order.totalAmount || 0);
        const created = new Date(order.createdAt);

        totalRevenue += amount;
        if (created >= startOfToday) todayRevenue += amount;
        if (created >= startOfMonth) monthRevenue += amount;

        const key = created.toISOString().slice(0, 10);
        if (dailyMap.has(key)) {
          const entry = dailyMap.get(key);
          entry.revenue += amount;
          entry.orders += 1;
        }
      }
    }

    return NextResponse.json({
      summary: {
        totalRevenue,
        todayRevenue,
        monthRevenue,
        totalOrders: allOrders.length,
        activeOrdersCount,
        totalCustomers,
        totalProducts,
      },
      statusCounts,
      dailySales: Array.from(dailyMap.values()),
      topProducts,
    });
  } catch (error) {
    console.error('GET /api/admin/stats error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل الإحصائيات' },
      { status: 500 }
    );
  }
}
