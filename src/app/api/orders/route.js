import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { after, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { normalizePhone, requireUser } from '@/lib/auth';
import Counter from '@/models/Counter';
import Order from '@/models/Order';
import Product from '@/models/Product';
import '@/models/Category';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import { calculateOrderBenefits } from '@/lib/offers';
import { verifyLocationPayload } from '@/lib/location';
import {
  asPlainString,
  getClientIp,
  sanitizeText,
  verifySameOrigin,
} from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';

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
      { error: 'تعذر تحميل الطلبات.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `order:${user._id}:${ip}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) return rate.response;

  try {
    const body = await request.json();
    const rawLoc = body.location && typeof body.location === 'object' ? body.location : null;
    const verifiedLoc = rawLoc
      ? verifyLocationPayload({
          lat: rawLoc.lat,
          lng: rawLoc.lng,
          formattedAddress: rawLoc.formattedAddress,
          locationToken: rawLoc.locationToken,
        })
      : { valid: false };

    if (!verifiedLoc.valid) {
      return NextResponse.json(
        {
          error:
            'يرجى تحديد موقع التوصيل الفعلي عبر البحث أو الخريطة أو GPS (غير مسموح بكتابة عنوان عشوائي).',
        },
        { status: 400 }
      );
    }

    const buildingDetails = sanitizeText(asPlainString(rawLoc?.buildingDetails || ''), 120);
    const deliveryAddress = buildingDetails
      ? `${verifiedLoc.formattedAddress} — ${buildingDetails}`
      : verifiedLoc.formattedAddress;
    const phone = normalizePhone(asPlainString(body.phone) || user.phone);
    const notes = sanitizeText(asPlainString(body.notes), 250);
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];

    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم هاتف صحيح للتواصل.' },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: 'سلة المشتريات فارغة.' },
        { status: 400 }
      );
    }

    const productIds = rawItems
      .map((i) => String(i?.productId || ''))
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (productIds.length !== rawItems.length) {
      return NextResponse.json(
        { error: 'بيانات الأصناف غير صالحة.' },
        { status: 400 }
      );
    }

    await connectDB();
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of rawItems) {
      const dbProduct = productMap.get(String(item.productId));
      const qty = Math.floor(Number(item.quantity));

      if (!dbProduct) {
        return NextResponse.json(
          { error: 'أحد الأصناف المختارة لم يعد متوفراً.' },
          { status: 400 }
        );
      }
      if (!dbProduct.isAvailable) {
        return NextResponse.json(
          { error: `عذراً، "${dbProduct.name}" غير متاح حالياً.` },
          { status: 400 }
        );
      }
      if (!Number.isFinite(qty) || qty < 1 || qty > 99) {
        return NextResponse.json(
          { error: 'كمية غير صالحة لأحد الأصناف.' },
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

    const counter = await Counter.findOneAndUpdate(
      { _id: 'orderNumber' },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    ).lean();
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderNumber = `HLW-${1000 + counter.seq}-${suffix}`;

    const settings = await getEffectiveStoreSettings();
    const benefits = calculateOrderBenefits({ items: verifiedItems, settings });

    const order = await Order.create({
      orderNumber,
      userId: user._id,
      items: verifiedItems,
      subtotalAmount: benefits.subtotalAmount,
      discountAmount: benefits.discountAmount,
      discountLabel: benefits.discountLabel,
      freeGift: benefits.freeGift,
      totalAmount: benefits.totalAmount,
      deliveryAddress,
      deliveryLat: verifiedLoc.lat,
      deliveryLng: verifiedLoc.lng,
      phone,
      notes,
      paymentMethod: 'cod',
      status: 'new',
    });

    const soldUpdates = verifiedItems.map((item) => ({
      updateOne: {
        filter: { _id: item.productId },
        update: { $inc: { soldCount: item.quantity } },
      },
    }));

    after(async () => {
      try {
        await connectDB();
        await Product.bulkWrite(soldUpdates);
      } catch (err) {
        console.error('Background soldCount update error:', err);
      }
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: 'تعذر تأكيد الطلب في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
