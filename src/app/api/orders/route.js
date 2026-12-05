import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { normalizePhone, requireUser } from '@/lib/auth';
import Order from '@/models/Order';
import Product from '@/models/Product';
import '@/models/Category';

export async function GET() {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const orders = await Order.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل الطلبات' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const deliveryAddress = String(body.deliveryAddress || '').trim();
    const phone = normalizePhone(body.phone || user.phone);
    const notes = String(body.notes || '').trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (deliveryAddress.length < 5) {
      return NextResponse.json(
        { error: 'يرجى كتابة عنوان التوصيل بالتفصيل' },
        { status: 400 }
      );
    }

    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم موبايل صحيح للتواصل' },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: 'سلة المشتريات فارغة' },
        { status: 400 }
      );
    }

    await connectDB();

    const productIds = rawItems.map((i) => i.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of rawItems) {
      const dbProduct = productMap.get(String(item.productId));
      const qty = Math.floor(Number(item.quantity));

      if (!dbProduct) {
        return NextResponse.json(
          { error: 'أحد المنتجات المختارة لم يعد موجوداً' },
          { status: 400 }
        );
      }
      if (!dbProduct.isAvailable) {
        return NextResponse.json(
          { error: `عذراً، "${dbProduct.name}" غير متاح حالياً` },
          { status: 400 }
        );
      }
      if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
        return NextResponse.json(
          { error: 'كمية غير صالحة لأحد المنتجات' },
          { status: 400 }
        );
      }

      verifiedItems.push({
        productId: dbProduct._id,
        name: dbProduct.name,
        price: dbProduct.price,
        quantity: qty,
        image: dbProduct.image || '',
      });
      totalAmount += dbProduct.price * qty;
    }

    // توليد رقم طلب مقروء وفريد
    const count = await Order.countDocuments();
    const randomSuffix = Math.floor(10 + Math.random() * 90);
    const orderNumber = `HLW-${1001 + count}${randomSuffix}`;

    const order = await Order.create({
      orderNumber,
      userId: user._id,
      items: verifiedItems,
      totalAmount,
      deliveryAddress,
      phone,
      notes,
      paymentMethod: 'cod',
      status: 'new',
    });

    // تحديث عداد المبيعات لكل منتج
    await Promise.all(
      verifiedItems.map((item) =>
        Product.updateOne(
          { _id: item.productId },
          { $inc: { soldCount: item.quantity } }
        )
      )
    );

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تأكيد الطلب' },
      { status: 500 }
    );
  }
}
