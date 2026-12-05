import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Product from '@/models/Product';
import '@/models/Category';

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
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const description = String(body.description || '').trim();
    const price = Number(body.price);
    const categoryId = String(body.categoryId || '').trim();
    const image = String(body.image || '').trim();
    const isAvailable =
      body.isAvailable !== undefined ? Boolean(body.isAvailable) : true;

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'اسم الحلوى يجب أن يكون حرفين على الأقل' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: 'يرجى إدخال سعر صحيح أكبر من صفر' },
        { status: 400 }
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        { error: 'يرجى اختيار القسم' },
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

    return NextResponse.json({ product: populated }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/products error:', error);
    return NextResponse.json(
      { error: 'تعذر إضافة الحلوى' },
      { status: 500 }
    );
  }
}
