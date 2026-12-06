import { NextResponse } from 'next/server';
import { getCachedActiveCatalog } from '@/lib/catalog';
import { escapeRegex, sanitizeText } from '@/lib/security';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = sanitizeText(searchParams.get('q') || '', 80);
    const categoryParam = sanitizeText(searchParams.get('category') || '', 60);
    const minPriceParam = searchParams.get('minPrice');
    const maxPriceParam = searchParams.get('maxPrice');

    const { categories, products: allProducts } = await getCachedActiveCatalog();

    let filtered = allProducts;

    if (categoryParam && categoryParam !== 'all') {
      const matchedCat = categories.find(
        (c) => c.slug === categoryParam || String(c._id) === categoryParam
      );
      if (!matchedCat) {
        return NextResponse.json({ products: [] });
      }
      const matchedId = String(matchedCat._id);
      filtered = filtered.filter(
        (p) => String(p.categoryId?._id || p.categoryId) === matchedId
      );
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filtered = filtered.filter(
        (p) => regex.test(p.name || '') || regex.test(p.description || '')
      );
    }

    const hasMin = minPriceParam !== null && minPriceParam !== '' && !Number.isNaN(Number(minPriceParam));
    const hasMax = maxPriceParam !== null && maxPriceParam !== '' && !Number.isNaN(Number(maxPriceParam));
    if (hasMin || hasMax) {
      const minVal = hasMin ? Math.max(0, Number(minPriceParam)) : null;
      const maxVal = hasMax ? Math.max(0, Number(maxPriceParam)) : null;
      filtered = filtered.filter((p) => {
        if (minVal !== null && p.price < minVal) return false;
        if (maxVal !== null && p.price > maxVal) return false;
        return true;
      });
    }

    return NextResponse.json(
      { products: filtered },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل قائمة الحلويات.' },
      { status: 500 }
    );
  }
}
