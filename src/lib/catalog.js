import mongoose from 'mongoose';
import { unstable_cache, revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from './db';
import Category from '@/models/Category';
import Product from '@/models/Product';

export const getCachedActiveCategories = unstable_cache(
  async () => {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    return JSON.parse(JSON.stringify(categories));
  },
  ['catalog-active-categories'],
  { tags: ['catalog', 'categories'], revalidate: 60 }
);

export const getCachedActiveCatalog = unstable_cache(
  async () => {
    await connectDB();
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    const activeIds = categories.map((c) => c._id);
    const [products, totalAvailableCount] = await Promise.all([
      Product.find({ categoryId: { $in: activeIds } })
        .populate('categoryId', 'name slug')
        .sort({ isAvailable: -1, soldCount: -1, createdAt: -1 })
        .lean(),
      Product.countDocuments({ isAvailable: true }),
    ]);

    return {
      categories: JSON.parse(JSON.stringify(categories)),
      products: JSON.parse(JSON.stringify(products)),
      totalProductsCount: totalAvailableCount,
    };
  },
  ['catalog-active-full'],
  { tags: ['catalog', 'categories', 'products'], revalidate: 60 }
);

export const getCachedProductById = unstable_cache(
  async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    await connectDB();
    const product = await Product.findById(id)
      .populate('categoryId', 'name slug isActive')
      .lean();
    if (!product || !product.categoryId?.isActive) return null;
    return JSON.parse(JSON.stringify(product));
  },
  ['catalog-product-by-id'],
  { tags: ['catalog', 'products'], revalidate: 60 }
);

export const getCachedRelatedProducts = unstable_cache(
  async (productId, categoryId) => {
    if (!mongoose.Types.ObjectId.isValid(productId)) return [];
    await connectDB();

    const activeCategories = await Category.find({ isActive: true })
      .select('_id')
      .lean();
    const activeIds = activeCategories.map((c) => c._id);

    const sameCategoryItems = mongoose.Types.ObjectId.isValid(categoryId)
      ? await Product.find({
          _id: { $ne: productId },
          categoryId,
          isAvailable: true,
        })
          .populate('categoryId', 'name slug')
          .sort({ soldCount: -1, createdAt: -1 })
          .limit(3)
          .lean()
      : [];

    if (sameCategoryItems.length >= 3) {
      return JSON.parse(JSON.stringify(sameCategoryItems));
    }

    const excludedIds = [productId, ...sameCategoryItems.map((p) => p._id)];
    const fallbackItems = await Product.find({
      _id: { $nin: excludedIds },
      categoryId: { $in: activeIds },
      isAvailable: true,
    })
      .populate('categoryId', 'name slug')
      .sort({ soldCount: -1, createdAt: -1 })
      .limit(3 - sameCategoryItems.length)
      .lean();

    return JSON.parse(JSON.stringify([...sameCategoryItems, ...fallbackItems]));
  },
  ['catalog-related-products'],
  { tags: ['catalog', 'categories', 'products'], revalidate: 60 }
);

export function revalidateCatalog({ immediate = true } = {}) {
  revalidateTag('catalog', immediate ? { expire: 0 } : 'max');
  revalidatePath('/');
  revalidatePath('/menu');
  revalidatePath('/menu/[id]', 'page');
}
