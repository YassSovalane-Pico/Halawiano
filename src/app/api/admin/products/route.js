import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Product from '@/models/Product';
import '@/models/Category';
import {
  asPlainString,
  getClientIp,
  sanitizeText,
  verifySameOrigin,
} from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';
import { revalidateCatalog } from '@/lib/catalog';

function isValidHttpUrlOrEmpty(url) {
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//') && !url.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const products = await Product.find()
    .populate('categoryId', 'name slug isActive')
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ products });
}

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = sanitizeText(asPlainString(body.name), 120);
    const description = sanitizeText(asPlainString(body.description), 600);
    const price = Number(body.price);
    const categoryId = asPlainString(body.categoryId).trim();
    const image = asPlainString(body.image).trim();
    const isAvailable =
      body.isAvailable !== undefined ? Boolean(body.isAvailable) : true;

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'يجب ألا يقل اسم الصنف عن حرفين.' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
      return NextResponse.json(
        { error: 'يرجى إدخال سعر صحيح.' },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return NextResponse.json(
        { error: 'يرجى اختيار قسم صالح.' },
        { status: 400 }
      );
    }

    if (!isValidHttpUrlOrEmpty(image)) {
      return NextResponse.json(
        { error: 'رابط الصورة غير صالح.' },
        { status: 400 }
      );
    }

    await connectDB();
    const product = await Product.create({
      name,
      description,
      price,
      categoryId,
      image,
      isAvailable,
    });

    const populated = await Product.findById(product._id)
      .populate('categoryId', 'name slug isActive')
      .lean();

    await logAuditEvent({
      action: 'PRODUCT_CREATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'Product',
      targetId: product._id,
      details: `إضافة صنف: ${product.name} (${product.price} ج.م)`,
      ip: getClientIp(request),
    });

    revalidateCatalog({ immediate: true });

    return NextResponse.json({ product: populated }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'تعذر إضافة الصنف.' },
      { status: 500 }
    );
  }
}
