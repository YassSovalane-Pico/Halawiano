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

export async function PATCH(request, context) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'الصنف غير موجود.' }, { status: 404 });
    }

    const body = await request.json();
    await connectDB();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: 'الصنف غير موجود.' }, { status: 404 });
    }

    if (body.name !== undefined) {
      const trimmed = sanitizeText(asPlainString(body.name), 120);
      if (trimmed.length < 2) {
        return NextResponse.json({ error: 'اسم الصنف قصير للغاية.' }, { status: 400 });
      }
      product.name = trimmed;
    }
    if (body.description !== undefined) {
      product.description = sanitizeText(asPlainString(body.description), 600);
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
        return NextResponse.json({ error: 'السعر غير صالح.' }, { status: 400 });
      }
      product.price = price;
    }
    if (body.categoryId !== undefined) {
      const catId = asPlainString(body.categoryId).trim();
      if (!mongoose.Types.ObjectId.isValid(catId)) {
        return NextResponse.json({ error: 'القسم غير صالح.' }, { status: 400 });
      }
      product.categoryId = catId;
    }
    if (body.image !== undefined) {
      const image = asPlainString(body.image).trim();
      if (!isValidHttpUrlOrEmpty(image)) {
        return NextResponse.json({ error: 'رابط الصورة غير صالح.' }, { status: 400 });
      }
      product.image = image;
    }
    if (body.isAvailable !== undefined) {
      product.isAvailable = Boolean(body.isAvailable);
    }

    await product.save();
    const populated = await Product.findById(id)
      .populate('categoryId', 'name slug isActive')
      .lean();

    await logAuditEvent({
      action: 'PRODUCT_UPDATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'Product',
      targetId: product._id,
      details: `تحديث صنف: ${product.name}`,
      ip: getClientIp(request),
    });

    revalidateCatalog({ immediate: true });

    return NextResponse.json({ product: populated });
  } catch (error) {
    console.error('PATCH /api/admin/products/[id] error:', error);
    return NextResponse.json({ error: 'تعذر تحديث الصنف.' }, { status: 500 });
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
      return NextResponse.json({ error: 'الصنف غير موجود.' }, { status: 404 });
    }

    await connectDB();
    const deleted = await Product.findByIdAndDelete(id).lean();
    if (deleted) {
      await logAuditEvent({
        action: 'PRODUCT_DELETED',
        actorId: user._id,
        actorRole: user.role,
        targetType: 'Product',
        targetId: id,
        details: `حذف صنف: ${deleted.name}`,
        ip: getClientIp(request),
      });
      revalidateCatalog({ immediate: true });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/admin/products/[id] error:', error);
    return NextResponse.json({ error: 'تعذر حذف الصنف.' }, { status: 500 });
  }
}
