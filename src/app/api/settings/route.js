import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { connectDB } from '@/lib/db';
import StoreSettings from '@/models/StoreSettings';
import User from '@/models/User';
import { DEFAULT_STORE_SETTINGS, buildWhatsAppUrl } from '@/lib/offers';

export const getEffectiveStoreSettings = unstable_cache(
  async () => {
    await connectDB();
    let doc = await StoreSettings.findOne({ key: 'default' }).lean();
    if (!doc) {
      doc = DEFAULT_STORE_SETTINGS;
    }

    let contactPhone = doc.whatsappPhone;
    if (!contactPhone) {
      const adminUser = await User.findOne({ role: 'admin' })
        .select('phone')
        .lean();
      contactPhone = adminUser?.phone || '';
    }

    const plain = doc ? JSON.parse(JSON.stringify(doc)) : {};

    return {
      ...DEFAULT_STORE_SETTINGS,
      ...plain,
      promoBundles: Array.isArray(plain.promoBundles) ? plain.promoBundles : [],
      whatsappPhone: contactPhone,
      whatsappUrl: buildWhatsAppUrl(contactPhone),
    };
  },
  ['effective-store-settings'],
  { tags: ['store-settings'], revalidate: 60 }
);

export async function GET() {
  try {
    const settings = await getEffectiveStoreSettings();
    return NextResponse.json(
      { settings },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
    );
  } catch (error) {
    console.error('GET /api/settings error:', error);
    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS });
  }
}
