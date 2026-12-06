import { Suspense } from 'react';
import { getCachedActiveCatalog } from '@/lib/catalog';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import MenuClient from './MenuClient';

export const revalidate = 60;

export const metadata = {
  title: 'المنيو | حلويانو',
};

export default async function MenuPage() {
  let categories = [];
  let products = [];
  let settings = null;

  try {
    const [catalog, effectiveSettings] = await Promise.all([
      getCachedActiveCatalog(),
      getEffectiveStoreSettings().catch(() => null),
    ]);
    categories = catalog.categories;
    products = catalog.products;
    settings = effectiveSettings;
  } catch {
    categories = [];
    products = [];
    settings = null;
  }

  return (
    <Suspense fallback={<div className="container" style={{ paddingBlock: 40 }}>جاري تحميل المنيو...</div>}>
      <MenuClient
        initialCategories={categories}
        initialProducts={products}
        initialSettings={settings}
      />
    </Suspense>
  );
}
