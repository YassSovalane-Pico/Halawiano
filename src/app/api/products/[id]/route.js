import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import '@/models/Category';

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    await connectDB();
    const product = await Product.findById(id)
      .populate('categoryId', 'name slug isActive')
      .lean();

    if (!product || !product.categoryId?.isActive) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل تفاصيل الحلوى' },
      { status: 500 }
    );
  }
}
