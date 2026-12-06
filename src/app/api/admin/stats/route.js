import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Category from '@/models/Category';
import Order from '@/models/Order';
import Product from '@/models/Product';
import User from '@/models/User';

function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toMonthKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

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

    const thirtyDaysAgo = new Date(startOfToday);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);

    const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalCustomers,
      totalProducts,
      allOrders,
      topProducts,
      allProducts,
      allCategories,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Order.find().select('totalAmount status createdAt').lean(),
      Product.find()
        .sort({ soldCount: -1 })
        .limit(5)
        .select('name price soldCount isAvailable')
        .lean(),
      Product.find().select('categoryId price soldCount').lean(),
      Category.find().select('name').lean(),
    ]);

    let totalRevenue = 0;
    let todayRevenue = 0;
    let monthRevenue = 0;
    let activeOrdersCount = 0;
    let nonCancelledOrdersCount = 0;

    const statusCounts = {
      new: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };

    // مصفوفة آخر 7 أيام
    const dailyMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = toLocalDateKey(d);
      dailyMap.set(key, {
        dateKey: key,
        label: d.toLocaleDateString('ar-EG', { weekday: 'short' }),
        fullLabel: d.toLocaleDateString('ar-EG', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        }),
        revenue: 0,
        orders: 0,
      });
    }

    // مصفوفة آخر 30 يوماً
    const thirtyDaysMap = new Map();
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i);
      const key = toLocalDateKey(d);
      thirtyDaysMap.set(key, {
        dateKey: key,
        label: d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' }),
        fullLabel: d.toLocaleDateString('ar-EG', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        }),
        revenue: 0,
        orders: 0,
      });
    }

    // مصفوفة آخر 6 أشهر
    const monthlyMap = new Map();
    for (let i = 0; i < 6; i++) {
      const d = new Date(sixMonthsStart.getFullYear(), sixMonthsStart.getMonth() + i, 1);
      const key = toMonthKey(d);
      monthlyMap.set(key, {
        dateKey: key,
        label: d.toLocaleDateString('ar-EG', { month: 'short' }),
        fullLabel: d.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }),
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
        nonCancelledOrdersCount += 1;
        const amount = Number(order.totalAmount || 0);
        const created = new Date(order.createdAt);

        totalRevenue += amount;
        if (created >= startOfToday) todayRevenue += amount;
        if (created >= startOfMonth) monthRevenue += amount;

        const dayKey = toLocalDateKey(created);
        if (dailyMap.has(dayKey)) {
          const entry = dailyMap.get(dayKey);
          entry.revenue += amount;
          entry.orders += 1;
        }
        if (thirtyDaysMap.has(dayKey)) {
          const entry = thirtyDaysMap.get(dayKey);
          entry.revenue += amount;
          entry.orders += 1;
        }

        const monthKey = toMonthKey(created);
        if (monthlyMap.has(monthKey)) {
          const entry = monthlyMap.get(monthKey);
          entry.revenue += amount;
          entry.orders += 1;
        }
      }
    }

    // تجميع المبيعات حسب القسم
    const categoryStatsMap = new Map();
    for (const cat of allCategories) {
      categoryStatsMap.set(cat._id.toString(), {
        _id: cat._id.toString(),
        name: cat.name,
        productCount: 0,
        soldCount: 0,
        revenue: 0,
      });
    }

    for (const prod of allProducts) {
      const catId = prod.categoryId ? prod.categoryId.toString() : null;
      if (!catId || !categoryStatsMap.has(catId)) continue;
      const entry = categoryStatsMap.get(catId);
      const sold = Number(prod.soldCount || 0);
      const price = Number(prod.price || 0);
      entry.productCount += 1;
      entry.soldCount += sold;
      entry.revenue += sold * price;
    }

    const categorySales = Array.from(categoryStatsMap.values()).sort(
      (a, b) => b.soldCount - a.soldCount || b.revenue - a.revenue
    );

    const avgOrderValue =
      nonCancelledOrdersCount > 0
        ? Math.round(totalRevenue / nonCancelledOrdersCount)
        : 0;

    return NextResponse.json({
      summary: {
        totalRevenue,
        todayRevenue,
        monthRevenue,
        totalOrders: allOrders.length,
        activeOrdersCount,
        totalCustomers,
        totalProducts,
        avgOrderValue,
      },
      statusCounts,
      dailySales: Array.from(dailyMap.values()),
      sales30Days: Array.from(thirtyDaysMap.values()),
      monthlySales: Array.from(monthlyMap.values()),
      categorySales,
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
