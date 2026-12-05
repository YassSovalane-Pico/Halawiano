import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Category from '@/models/Category';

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
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const sortOrder = Number(body.sortOrder || 0);
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'اسم القسم يجب أن يكون حرفين على الأقل' },
        { status: 400 }
      );
    }

    await connectDB();
    const slug = body.slug ? makeSlug(body.slug) : makeSlug(name);

    const exists = await Category.findOne({ $or: [{ name }, { slug }] });
    if (exists) {
      return NextResponse.json(
        { error: 'يوجد قسم بنفس الاسم أو الرابط بالفعل' },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name,
      slug,
      isActive,
      sortOrder,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/categories error:', error);
    return NextResponse.json(
      { error: 'تعذر إضافة القسم' },
      { status: 500 }
    );
  }
}
