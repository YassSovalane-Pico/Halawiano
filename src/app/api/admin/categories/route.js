import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Category from '@/models/Category';
import {
  asPlainString,
  getClientIp,
  sanitizeText,
  verifySameOrigin,
} from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';
import { revalidateCatalog } from '@/lib/catalog';

function makeSlug(text) {
  const base = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FFa-z0-9\-]/g, '');
  return base || `cat-${Date.now()}`;
}

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const categories = await Category.find()
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  return NextResponse.json({ categories });
}

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = sanitizeText(asPlainString(body.name), 80);
    const sortOrder = Number(body.sortOrder || 0);
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'يجب ألا يقل اسم القسم عن حرفين.' },
        { status: 400 }
      );
    }

    await connectDB();
    const slug = body.slug
      ? makeSlug(sanitizeText(asPlainString(body.slug), 80))
      : makeSlug(name);

    const exists = await Category.findOne({ $or: [{ name }, { slug }] }).lean();
    if (exists) {
      return NextResponse.json(
        { error: 'يوجد قسم مسجل بنفس الاسم أو المعرف.' },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name,
      slug,
      isActive,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    });

    await logAuditEvent({
      action: 'CATEGORY_CREATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'Category',
      targetId: category._id,
      details: `إضافة قسم: ${category.name}`,
      ip: getClientIp(request),
    });

    revalidateCatalog({ immediate: true });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/categories error:', error);
    return NextResponse.json(
      { error: 'تعذر إضافة القسم.' },
      { status: 500 }
    );
  }
}
