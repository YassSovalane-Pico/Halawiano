import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getCachedProductById } from '@/lib/catalog';

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    const product = await getCachedProductById(id);

    if (!product) {
      return NextResponse.json({ error: 'المنتج غير موجود' }, { status: 404 });
    }

    return NextResponse.json(
      { product },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل تفاصيل الحلوى' },
      { status: 500 }
    );
  }
}
