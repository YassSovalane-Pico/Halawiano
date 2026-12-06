import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import StoreSettings from '@/models/StoreSettings';
import User from '@/models/User';
import { DEFAULT_STORE_SETTINGS, buildWhatsAppUrl } from '@/lib/offers';

export async function getEffectiveStoreSettings() {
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
}

export async function GET() {
  try {
    const settings = await getEffectiveStoreSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('GET /api/settings error:', error);
    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS });
  }
}
