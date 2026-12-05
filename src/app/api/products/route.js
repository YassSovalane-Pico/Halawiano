import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { escapeRegex, sanitizeText } from '@/lib/security';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = sanitizeText(searchParams.get('q') || '', 80);
    const categoryParam = sanitizeText(searchParams.get('category') || '', 60);
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');

    const activeCategories = await Category.find({ isActive: true }).lean();
    const activeCatIds = activeCategories.map((c) => c._id);

    const filter = {
      categoryId: { $in: activeCatIds },
    };

    if (categoryParam && categoryParam !== 'all') {
      const matchedCat = activeCategories.find(
        (c) => c.slug === categoryParam || c._id.toString() === categoryParam
      );
      if (matchedCat) {
        filter.categoryId = matchedCat._id;
      } else {
        return NextResponse.json({ products: [] });
      }
    }

    if (q) {
      const safePattern = escapeRegex(q);
      filter.$or = [
        { name: { $regex: safePattern, $options: 'i' } },
        { description: { $regex: safePattern, $options: 'i' } },
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice !== null && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Math.max(0, Number(minPrice));
      }
      if (maxPrice !== null && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Math.max(0, Number(maxPrice));
      }
      if (Object.keys(filter.price).length === 0) {
        delete filter.price;
      }
    }

    const products = await Product.find(filter)
      .populate('categoryId', 'name slug')
      .sort({ isAvailable: -1, soldCount: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({ products });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل قائمة الحلويات.' },
      { status: 500 }
    );
  }
}
