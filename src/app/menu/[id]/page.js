import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import '@/models/Category';
import ProductDetailClient from './ProductDetailClient';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();
  const product = await Product.findById(id)
    .populate('categoryId', 'name slug isActive')
    .lean();

  if (!product || !product.categoryId?.isActive) {
    notFound();
  }

  return <ProductDetailClient product={JSON.parse(JSON.stringify(product))} />;
}
