import { NextResponse } from 'next/server';
import { getCachedActiveCategories } from '@/lib/catalog';

export async function GET() {
  try {
    const categories = await getCachedActiveCategories();
    return NextResponse.json(
      { categories },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل الأقسام' },
      { status: 500 }
    );
  }
}
