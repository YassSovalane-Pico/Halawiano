import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { connectDB } from '@/lib/db';
import { normalizePhone, requireAdmin } from '@/lib/auth';
import StoreSettings from '@/models/StoreSettings';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import { asPlainString, getClientIp, sanitizeText, verifySameOrigin } from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';

function isSafeOfferImage(url) {
  if (!url) return false;
  if (url.startsWith('/images/') || url.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
  } catch {
    return false;
  }
}

function sanitizePromoBundles(rawBundles) {
  if (!Array.isArray(rawBundles)) return [];
  const cleaned = [];

  for (let i = 0; i < Math.min(rawBundles.length, 24); i++) {
    const item = rawBundles[i];
    if (!item || typeof item !== 'object') continue;

    const title = sanitizeText(asPlainString(item.title || ''), 120);
    if (!title) continue;

    const rawId = asPlainString(item.id || '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '');
    const id = rawId || `offer-${i + 1}`;

    const badge = sanitizeText(asPlainString(item.badge || ''), 40);
    const highlight = sanitizeText(asPlainString(item.highlight || ''), 24);
    const description = sanitizeText(asPlainString(item.description || ''), 280);
    const rawImg = asPlainString(item.image || '').trim();
    const image = isSafeOfferImage(rawImg) ? rawImg : '';

    const rawHref = asPlainString(item.categoryHref || '').trim();
    const categoryHref = rawHref.startsWith('/menu') ? rawHref.slice(0, 120) : '/menu';

    const productIds = Array.isArray(item.productIds)
      ? Array.from(
          new Set(
            item.productIds
              .map((pid) => asPlainString(pid || '').trim())
              .filter((pid) => mongoose.Types.ObjectId.isValid(pid))
          )
        ).slice(0, 20)
      : [];

    const targetQty = Math.min(30, Math.max(1, Math.floor(Number(item.targetQty || 3))));
    const isActive = item.isActive !== false;

    cleaned.push({
      id,
      badge,
      highlight,
      title,
      description,
      image,
      categoryHref,
      productIds,
      targetQty,
      isActive,
    });
  }

  return cleaned;
}

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const settings = await getEffectiveStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const whatsappPhone = normalizePhone(asPlainString(body.whatsappPhone || ''));
    const offersEnabled = Boolean(body.offersEnabled);

    const tier1MinQty = Math.max(1, Math.floor(Number(body.tier1MinQty || 3)));
    const tier1DiscountPct = Math.min(90, Math.max(0, Number(body.tier1DiscountPct || 0)));
    const tier2MinQty = Math.max(1, Math.floor(Number(body.tier2MinQty || 5)));
    const tier2DiscountPct = Math.min(90, Math.max(0, Number(body.tier2DiscountPct || 0)));
    const tier3MinQty = Math.max(1, Math.floor(Number(body.tier3MinQty || 7)));
    const tier3DiscountPct = Math.min(90, Math.max(0, Number(body.tier3DiscountPct || 0)));
    const giftMinQty = Math.max(1, Math.floor(Number(body.giftMinQty || 4)));
    const giftLabel = sanitizeText(asPlainString(body.giftLabel || ''), 120);
    const giftWrapMinAmount = Math.max(0, Number(body.giftWrapMinAmount || 0));

    if (whatsappPhone && !/^\+?[0-9]{8,15}$/.test(whatsappPhone)) {
      return NextResponse.json(
        { error: 'يرجى إدخال رقم واتساب صحيح أو تركه فارغاً لاستخدام رقم الإدارة.' },
        { status: 400 }
      );
    }

    const updateSet = {
      key: 'default',
      whatsappPhone,
      offersEnabled,
      tier1MinQty,
      tier1DiscountPct,
      tier2MinQty,
      tier2DiscountPct,
      tier3MinQty,
      tier3DiscountPct,
      giftMinQty,
      giftLabel,
      giftWrapMinAmount,
    };

    if (Array.isArray(body.promoBundles)) {
      updateSet.promoBundles = sanitizePromoBundles(body.promoBundles);
    }

    await connectDB();
    await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: updateSet },
      { upsert: true, returnDocument: 'after' }
    );

    await logAuditEvent({
      action: 'STORE_SETTINGS_UPDATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'StoreSettings',
      targetId: 'default',
      details: `تحديث إعدادات العروض والواتساب (مفعّلة: ${offersEnabled ? 'نعم' : 'لا'}، باقات مخصصة: ${
        Array.isArray(updateSet.promoBundles) ? updateSet.promoBundles.length : 'بدون تغيير'
      })`,
      ip: getClientIp(request),
    });

    revalidateTag('store-settings', { expire: 0 });
    const settings = await getEffectiveStoreSettings();
    revalidatePath('/');
    revalidatePath('/menu');
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('PATCH /api/admin/settings error:', error);
    return NextResponse.json(
      { error: 'تعذر حفظ إعدادات المتجر.' },
      { status: 500 }
    );
  }
}
