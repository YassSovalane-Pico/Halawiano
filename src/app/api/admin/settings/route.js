import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import { normalizePhone, requireAdmin } from '@/lib/auth';
import StoreSettings from '@/models/StoreSettings';
import { getEffectiveStoreSettings } from '@/app/api/settings/route';
import { asPlainString, getClientIp, sanitizeText, verifySameOrigin } from '@/lib/security';
import { logAuditEvent } from '@/lib/audit';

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

    await connectDB();
    await StoreSettings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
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
        },
      },
      { upsert: true, new: true }
    );

    await logAuditEvent({
      action: 'STORE_SETTINGS_UPDATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'StoreSettings',
      targetId: 'default',
      details: `تحديث إعدادات العروض والواتساب (مفعّلة: ${offersEnabled ? 'نعم' : 'لا'})`,
      ip: getClientIp(request),
    });

    const settings = await getEffectiveStoreSettings();
    revalidatePath('/');
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('PATCH /api/admin/settings error:', error);
    return NextResponse.json(
      { error: 'تعذر حفظ إعدادات المتجر.' },
      { status: 500 }
    );
  }
}
