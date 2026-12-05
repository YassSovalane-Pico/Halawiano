export const DEFAULT_STORE_SETTINGS = {
  whatsappPhone: '',
  offersEnabled: true,
  tier1MinQty: 3,
  tier1DiscountPct: 10,
  tier2MinQty: 5,
  tier2DiscountPct: 15,
  tier3MinQty: 7,
  tier3DiscountPct: 20,
  giftMinQty: 4,
  giftLabel: 'كوكيز شوكولاتة دبل تشيب (هدية مجانية)',
  giftWrapMinAmount: 500,
};

/**
 * حساب الخصم التلقائي والهدية المجانية بناءً على إجمالي الكمية والمبلغ وإعدادات المتجر
 */
export function calculateOrderBenefits({ items = [], settings = DEFAULT_STORE_SETTINGS }) {
  const cfg = { ...DEFAULT_STORE_SETTINGS, ...(settings || {}) };

  let subtotalAmount = 0;
  let totalQty = 0;

  for (const item of items) {
    const price = Number(item.price || 0);
    const qty = Number(item.quantity || 0);
    subtotalAmount += price * qty;
    totalQty += qty;
  }

  if (!cfg.offersEnabled || totalQty === 0) {
    return {
      totalQty,
      subtotalAmount,
      discountPct: 0,
      discountAmount: 0,
      discountLabel: '',
      freeGift: '',
      freeGiftWrap: false,
      totalAmount: subtotalAmount,
    };
  }

  // اختيار أعلى شريحة خصم مستحقة
  const tiers = [
    { minQty: Number(cfg.tier1MinQty), pct: Number(cfg.tier1DiscountPct), name: 'باقة التذوق' },
    { minQty: Number(cfg.tier2MinQty), pct: Number(cfg.tier2DiscountPct), name: 'باقة الضيافة' },
    { minQty: Number(cfg.tier3MinQty), pct: Number(cfg.tier3DiscountPct), name: 'باقة المناسبات' },
  ]
    .filter((t) => t.minQty > 0 && t.pct > 0)
    .sort((a, b) => b.minQty - a.minQty);

  const matchedTier = tiers.find((t) => totalQty >= t.minQty);
  const discountPct = matchedTier ? matchedTier.pct : 0;
  const discountAmount = Math.round((subtotalAmount * discountPct) / 100);
  const discountLabel = matchedTier
    ? `${matchedTier.name} (خصم ${discountPct}%)`
    : '';

  const freeGift =
    Number(cfg.giftMinQty) > 0 && totalQty >= Number(cfg.giftMinQty) && cfg.giftLabel
      ? cfg.giftLabel
      : '';

  const freeGiftWrap =
    Number(cfg.giftWrapMinAmount) > 0 && subtotalAmount >= Number(cfg.giftWrapMinAmount);

  const totalAmount = Math.max(0, subtotalAmount - discountAmount);

  return {
    totalQty,
    subtotalAmount,
    discountPct,
    discountAmount,
    discountLabel,
    freeGift,
    freeGiftWrap,
    totalAmount,
  };
}

/**
 * بناء قائمة العروض الستة المعروضة في الشريط المتحرك بالصفحة الرئيسية
 */
export function buildPromotionalOffers(settings = DEFAULT_STORE_SETTINGS) {
  const cfg = { ...DEFAULT_STORE_SETTINGS, ...(settings || {}) };
  return [
    {
      id: 'tier-1',
      badge: 'عرض الباقات',
      highlight: `${cfg.tier1DiscountPct}%`,
      title: `باقة التذوق (${cfg.tier1MinQty} قطع فأكثر)`,
      description: `خصم تلقائي ${cfg.tier1DiscountPct}% يُطبق مباشرة في سلة المشتريات عند طلب ${cfg.tier1MinQty} قطع أو أكثر.`,
      image: '/images/products/strawberry-cake.jpg',
    },
    {
      id: 'gift-1',
      badge: 'هدية الدار',
      highlight: 'هدية',
      title: `قطعة مجانية عند ${cfg.giftMinQty} قطع`,
      description: `احصل على ${cfg.giftLabel} تلقائياً مع طلبك بمجرد وصول السلة إلى ${cfg.giftMinQty} قطع.`,
      image: '/images/products/double-chip-cookies.jpg',
    },
    {
      id: 'tier-2',
      badge: 'باقة الضيافة',
      highlight: `${cfg.tier2DiscountPct}%`,
      title: `خصم الضيافة (${cfg.tier2MinQty} قطع فأكثر)`,
      description: `وفّر ${cfg.tier2DiscountPct}% من إجمالي الفاتورة تلقائياً لتجمعات العائلة والزيارات الراقية.`,
      image: '/images/products/chocolate-ganache-cake.jpg',
    },
    {
      id: 'tier-3',
      badge: 'باقة المناسبات',
      highlight: `${cfg.tier3DiscountPct}%`,
      title: `العرض الأكبر (${cfg.tier3MinQty} قطع فأكثر)`,
      description: `أعلى خصم تلقائي ${cfg.tier3DiscountPct}% بالإضافة إلى هدية الدار المجانية في طلب واحد.`,
      image: '/images/products/glazed-donuts-box.jpg',
    },
    {
      id: 'wrap-1',
      badge: 'تقديم فاخر',
      highlight: 'مجاني',
      title: `تغليف هدايا فاخر فوق ${cfg.giftWrapMinAmount} ج.م`,
      description: `ترتيب وتغليف خاص للحلويات يحفظ شكلها وجودتها عند وصول الطلب إلى ${cfg.giftWrapMinAmount} ج.م.`,
      image: '/images/products/blueberry-cheesecake.jpg',
    },
    {
      id: 'cakes-duo',
      badge: 'مختارات الدار',
      highlight: 'مزدوج',
      title: 'اجمع بين التورت والشرقي بخصم واحد',
      description: 'اختر أي أصناف مختلفة من القائمة وتُحسب جميعها معاً للوصول إلى شريحة الخصم والهدية.',
      image: '/images/products/mango-kunafa.jpg',
    },
  ];
}

/**
 * تحويل رقم الهاتف إلى رابط واتساب دولي صالح
 */
export function buildWhatsAppUrl(rawPhone = '', text = 'مرحباً دار حلويانو، أود الاستفسار عن الطلبات والعروض.') {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (!digits) return '';

  let intl = digits;
  if (digits.startsWith('01') && digits.length === 11) {
    intl = `20${digits.slice(1)}`;
  } else if (digits.startsWith('00')) {
    intl = digits.slice(2);
  }

  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}
