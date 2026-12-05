import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Product from '@/models/Product';
import '@/models/Category';

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    const body = await request.json();
    await connectDB();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    if (body.name !== undefined) {
      const trimmed = String(body.name).trim();
      if (trimmed.length < 2) {
        return NextResponse.json({ error: 'اسم الحلوى قصير جداً' }, { status: 400 });
      }
      product.name = trimmed;
    }
    if (body.description !== undefined) {
      product.description = String(body.description).trim();
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json({ error: 'السعر غير صالح' }, { status: 400 });
      }
      product.price = price;
    }
    if (body.categoryId !== undefined) product.categoryId = body.categoryId;
    if (body.image !== undefined) product.image = String(body.image).trim();
    if (body.isAvailable !== undefined) {
      product.isAvailable = Boolean(body.isAvailable);
    }

    await product.save();
    const populated = await Product.findById(id)
      .populate('categoryId', 'name slug isActive')
      .lean();

    return NextResponse.json({ product: populated });
  } catch (error) {
    console.error('PATCH /api/admin/products/[id] error:', error);
    return NextResponse.json({ error: 'تعذر تحديث المنتج' }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    await connectDB();
    await Product.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/products/[id] error:', error);
    return NextResponse.json({ error: 'تعذر حذف المنتج' }, { status: 500 });
  }
}
