import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Category from '@/models/Category';
import Product from '@/models/Product';

export async function PATCH(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'القسم غير موجود' }, { status: 404 });
    }

    const body = await request.json();
    await connectDB();

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json({ error: 'القسم غير موجود' }, { status: 404 });
    }

    if (body.name !== undefined) {
      const trimmed = String(body.name).trim();
      if (trimmed.length < 2) {
        return NextResponse.json({ error: 'اسم القسم قصير جداً' }, { status: 400 });
      }
      category.name = trimmed;
    }
    if (body.isActive !== undefined) category.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined) category.sortOrder = Number(body.sortOrder);

    await category.save();
    return NextResponse.json({ category });
  } catch (error) {
    console.error('PATCH /api/admin/categories/[id] error:', error);
    return NextResponse.json({ error: 'تعذر تحديث القسم' }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'القسم غير موجود' }, { status: 404 });
    }

    await connectDB();
    const linkedProducts = await Product.countDocuments({ categoryId: id });
    if (linkedProducts > 0) {
      return NextResponse.json(
        {
          error: `لا يمكن حذف القسم لوجود ${linkedProducts} منتجات مرتبطة به. يمكنك إخفاؤه بدلاً من الحذف.`,
        },
        { status: 400 }
      );
    }

    await Category.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/categories/[id] error:', error);
    return NextResponse.json({ error: 'تعذر حذف القسم' }, { status: 500 });
  }
}
