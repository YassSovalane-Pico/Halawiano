import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import {
  getCachedProductById,
  getCachedRelatedProducts,
} from '@/lib/catalog';
import ProductDetailClient from './ProductDetailClient';

export const revalidate = 60;

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  const product = await getCachedProductById(id);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getCachedRelatedProducts(
    product._id,
    product.categoryId?._id
  );

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
