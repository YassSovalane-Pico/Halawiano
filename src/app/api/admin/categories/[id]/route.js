import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Category from '@/models/Category';
import Product from '@/models/Product';
import {
  asPlainString,
  getClientIp,
  sanitizeText,
  verifySameOrigin,
} from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';
import { revalidateCatalog } from '@/lib/catalog';

export async function PATCH(request, context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'القسم غير موجود.' }, { status: 404 });
    }

    const body = await request.json();
    await connectDB();

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json({ error: 'القسم غير موجود.' }, { status: 404 });
    }

    if (body.name !== undefined) {
      const trimmed = sanitizeText(asPlainString(body.name), 80);
      if (trimmed.length < 2) {
        return NextResponse.json({ error: 'اسم القسم قصير للغاية.' }, { status: 400 });
      }
      category.name = trimmed;
    }
    if (body.isActive !== undefined) category.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      category.sortOrder = Number(body.sortOrder);
    }

    await category.save();

    await logAuditEvent({
      action: 'CATEGORY_UPDATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'Category',
      targetId: category._id,
      details: `تعديل قسم: ${category.name} (${category.isActive ? 'ظاهر' : 'مخفي'})`,
      ip: getClientIp(request),
    });

    revalidateCatalog({ immediate: true });

    return NextResponse.json({ category });
  } catch (error) {
    console.error('PATCH /api/admin/categories/[id] error:', error);
    return NextResponse.json({ error: 'تعذر تحديث القسم.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'القسم غير موجود.' }, { status: 404 });
    }

    await connectDB();
    const linkedProducts = await Product.countDocuments({ categoryId: id });
    if (linkedProducts > 0) {
      return NextResponse.json(
        {
          error: `لا يمكن حذف القسم لوجود ${linkedProducts} أصناف مرتبطة به. يمكن إخفاؤه بدلاً من الحذف.`,
        },
        { status: 400 }
      );
    }

    const deleted = await Category.findByIdAndDelete(id).lean();
    if (deleted) {
      await logAuditEvent({
        action: 'CATEGORY_DELETED',
        actorId: user._id,
        actorRole: user.role,
        targetType: 'Category',
        targetId: id,
        details: `حذف قسم: ${deleted.name}`,
        ip: getClientIp(request),
      });
      revalidateCatalog({ immediate: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/categories/[id] error:', error);
    return NextResponse.json({ error: 'تعذر حذف القسم.' }, { status: 500 });
  }
}
