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
  promoBundles: [],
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
 * العروض الافتراضية الجاهزة قبل تخصيصها من لوحة الإدارة
 */
export function getDefaultPromoBundles(settings = DEFAULT_STORE_SETTINGS) {
  const cfg = { ...DEFAULT_STORE_SETTINGS, ...(settings || {}) };
  return [
    {
      id: 'night-bundle',
      badge: 'باقة السهرة',
      highlight: `${cfg.tier1DiscountPct}%`,
      title: 'باقة السهرة الملكية (3 أصناف)',
      description: `تورتة شوكولاتة جاناش + بوكس دوناتس مشكل + كوكيز دبل تشيب بخصم تلقائي ${cfg.tier1DiscountPct}%.`,
      image: '/images/products/chocolate-ganache-cake.jpg',
      categoryHref: '/menu?category=cakes',
      keywords: ['تورتة شوكولاتة جاناش', 'بوكس دوناتس مشكل', 'كوكيز شوكولاتة دبل تشيب'],
      targetQty: Math.max(3, Number(cfg.tier1MinQty) || 3),
      isActive: true,
    },
    {
      id: 'oriental-feast',
      badge: 'ضيافة شرقية',
      highlight: 'هدية',
      title: 'وليمة الشرق الفاخرة (4 أصناف + هدية)',
      description: `كنافة بالمانجو + بقلاوة بالفستق + كنافة نابلسية + بسبوسة بالبندق مع خصم و${cfg.giftLabel}.`,
      image: '/images/products/pistachio-baklava.jpg',
      categoryHref: '/menu?category=oriental',
      keywords: ['كنافة بالمانجو', 'بقلاوة بالفستق', 'كنافة نابلسية', 'بسبوسة بالبندق'],
      targetQty: Math.max(4, Number(cfg.giftMinQty) || 4),
      isActive: true,
    },
    {
      id: 'choco-lovers',
      badge: 'عشاق الشوكولاتة',
      highlight: `${cfg.tier1DiscountPct}%`,
      title: 'بوكس الكاكاو والجاناش',
      description: 'براونيز دارك تشوكليت + دوناتس محشية نوتيلا + سان سيباستيان بالجاناش + كوكيز دبل تشيب.',
      image: '/images/products/hazelnut-brownies.jpg',
      categoryHref: '/menu?category=cookies',
      keywords: ['براونيز', 'نوتيلا', 'سان سيباستيان', 'كوكيز شوكولاتة دبل تشيب'],
      targetQty: 4,
      isActive: true,
    },
    {
      id: 'pistachio-gold',
      badge: 'نخبة الفستق',
      highlight: 'فاخر',
      title: 'توليفة الفستق الحلبي الذهبية',
      description: 'تورتة فستق وكراميل + تشيز كيك فستق + دوناتس فستق + بقلاوة بالفستق الحلبي بتغليف هدايا مجاني.',
      image: '/images/products/pistachio-caramel-cake.jpg',
      categoryHref: '/menu?category=cakes',
      keywords: ['تورتة فستق', 'تشيز كيك فستق', 'دوناتس فستق', 'بقلاوة بالفستق'],
      targetQty: 4,
      isActive: true,
    },
    {
      id: 'coffee-cheesecake',
      badge: 'مزاج القهوة',
      highlight: `${cfg.tier1DiscountPct}%`,
      title: 'مختارات القهوة والتشيز كيك',
      description: 'تيراميسو إيطالي + تشيز كيك توت أزرق + كوكيز لوتس محشي كراميل جاهزة للطلب الفوري.',
      image: '/images/products/tiramisu-cake.jpg',
      categoryHref: '/menu?category=cheesecake',
      keywords: ['تيراميسو', 'تشيز كيك توت أزرق', 'كوكيز لوتس'],
      targetQty: 3,
      isActive: true,
    },
    {
      id: 'donuts-party',
      badge: 'عرض الدوناتس',
      highlight: `${cfg.tier2DiscountPct}%`,
      title: 'تشكيلة الدوناتس المتنوعة',
      description: `اجمع نكهات الدوناتس (كراميل مملح، نوتيلا، فستق، قرفة، ومشكل) ووفّر ${cfg.tier2DiscountPct}% فوراً.`,
      image: '/images/products/salted-caramel-donuts.jpg',
      categoryHref: '/menu?category=donuts',
      keywords: ['بوكس دوناتس مشكل', 'كراميل مملح', 'دوناتس محشية نوتيلا', 'دوناتس فستق', 'قرفة'],
      targetQty: Math.max(5, Number(cfg.tier2MinQty) || 5),
      isActive: true,
    },
    {
      id: 'celebration-max',
      badge: 'باقة المناسبات',
      highlight: `${cfg.tier3DiscountPct}%`,
      title: `العرض الكبير (${cfg.tier3MinQty} أصناف بأقصى خصم)`,
      description: `توليفة حفلات شاملة تمنحك خصم ${cfg.tier3DiscountPct}% + هدية مجانية + تغليف فاخر تلقائياً.`,
      image: '/images/products/red-velvet-cake.jpg',
      categoryHref: '/menu',
      keywords: [
        'تورتة فراولة',
        'تورتة ريد فيلفيت',
        'بوكس دوناتس مشكل',
        'تشيز كيك لوتس',
        'بقلاوة بالفستق',
        'بوكس ميني كوكيز',
        'طاجن أم علي',
      ],
      targetQty: Math.max(7, Number(cfg.tier3MinQty) || 7),
      isActive: true,
    },
    {
      id: 'lotus-caramel-duo',
      badge: 'مذاق الكراميل',
      highlight: 'هدية',
      title: 'باقة اللوتس والكراميل الذهبية',
      description: 'تشيز كيك لوتس + كوكيز لوتس محشي + دوناتس كراميل مملح + تشيز كيك مانجو مع هدية الدار.',
      image: '/images/products/lotus-cheesecake.jpg',
      categoryHref: '/menu?category=cheesecake',
      keywords: ['تشيز كيك لوتس', 'كوكيز لوتس', 'كراميل مملح', 'تشيز كيك مانجو'],
      targetQty: 4,
      isActive: true,
    },
    {
      id: 'tasting-starter',
      badge: 'باقة التذوق',
      highlight: `${cfg.tier1DiscountPct}%`,
      title: `باقة التذوق السريعة (${cfg.tier1MinQty} قطع)`,
      description: `بداية سريعة تجمع تشيز كيك توت أزرق + طاجن أم علي + كوكيز ريد فيلفيت بخصم ${cfg.tier1DiscountPct}%.`,
      image: '/images/products/blueberry-cheesecake.jpg',
      categoryHref: '/menu',
      keywords: ['تشيز كيك توت أزرق', 'أم علي', 'كوكيز ريد فيلفيت'],
      targetQty: Math.max(3, Number(cfg.tier1MinQty) || 3),
      isActive: true,
    },
  ];
}

/**
 * مطابقة أصناف الباقة الترويجية سواء عبر معرفات المنتجات المحفوظة أو الكلمات الدلالية
 */
function resolveBundleItems({ productIds = [], keywords = [] }, products = [], targetQty = 3) {
  const available = Array.isArray(products)
    ? products.filter((p) => p && p.isAvailable !== false)
    : [];

  if (available.length === 0) return [];

  const byId = new Map(available.map((p) => [String(p._id), p]));
  const chosen = [];
  const usedIds = new Set();

  if (Array.isArray(productIds) && productIds.length > 0) {
    for (const rawId of productIds) {
      const id = String(rawId || '');
      const prod = byId.get(id);
      if (prod && !usedIds.has(id)) {
        usedIds.add(id);
        chosen.push({ product: prod, quantity: 1 });
      }
    }
  }

  if (chosen.length === 0 && Array.isArray(keywords)) {
    for (const kw of keywords) {
      const found = available.find(
        (p) => !usedIds.has(String(p._id)) && String(p.name || '').includes(kw)
      );
      if (found) {
        usedIds.add(String(found._id));
        chosen.push({ product: found, quantity: 1 });
      }
    }
  }

  for (const item of available) {
    if (chosen.length >= targetQty) break;
    if (!usedIds.has(String(item._id))) {
      usedIds.add(String(item._id));
      chosen.push({ product: item, quantity: 1 });
    }
  }

  return chosen;
}

/**
 * إضافة معرف العرض لرابط القسم في المنيو لتشغيل شريط المتابعة الحي
 */
function appendOfferParam(baseHref = '/menu', offerId = '') {
  const cleanBase = String(baseHref || '/menu').startsWith('/') ? String(baseHref || '/menu') : '/menu';
  if (!offerId) return cleanBase;
  const sep = cleanBase.includes('?') ? '&' : '?';
  return `${cleanBase}${sep}offer=${encodeURIComponent(offerId)}`;
}

/**
 * بناء قائمة العروض المعروضة في الشريط المتحرك بالصفحة الرئيسية وشريط المنيو
 */
export function buildPromotionalOffers(settings = DEFAULT_STORE_SETTINGS, products = []) {
  const cfg = { ...DEFAULT_STORE_SETTINGS, ...(settings || {}) };
  const hasCustomBundles = Array.isArray(cfg.promoBundles) && cfg.promoBundles.length > 0;
  const sourceBundles = hasCustomBundles
    ? cfg.promoBundles.filter((b) => b && b.isActive !== false)
    : getDefaultPromoBundles(cfg);

  return sourceBundles.map((offer) => {
    const resolvedItems = resolveBundleItems(offer, products, Number(offer.targetQty) || 3);
    const flatItems = resolvedItems.map(({ product, quantity }) => ({
      price: product.price,
      quantity,
    }));
    const benefits = calculateOrderBenefits({ items: flatItems, settings: cfg });
    const fallbackImage = resolvedItems[0]?.product?.image || '/images/products/chocolate-ganache-cake.jpg';

    return {
      ...offer,
      image: offer.image || fallbackImage,
      categoryHref: appendOfferParam(offer.categoryHref || '/menu', offer.id),
      resolvedItems,
      benefits,
    };
  });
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
