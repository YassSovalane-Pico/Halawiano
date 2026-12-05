import { Suspense } from 'react';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import MenuClient from './MenuClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'المنيو | حلويانو',
};

export default async function MenuPage() {
  await connectDB();
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  const activeIds = categories.map((c) => c._id);
  const products = await Product.find({ categoryId: { $in: activeIds } })
    .populate('categoryId', 'name slug')
    .sort({ isAvailable: -1, soldCount: -1, createdAt: -1 })
    .lean();

  return (
    <Suspense fallback={<div className="container" style={{ paddingBlock: 40 }}>جاري تحميل المنيو...</div>}>
      <MenuClient
        initialCategories={JSON.parse(JSON.stringify(categories))}
        initialProducts={JSON.parse(JSON.stringify(products))}
      />
    </Suspense>
  );
}
