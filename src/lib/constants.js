export const ORDER_STATUS_LIST = [
  { key: 'new', label: 'طلب جديد', badgeClass: 'badge-pink' },
  { key: 'preparing', label: 'جاري التجهيز', badgeClass: 'badge-warning' },
  { key: 'out_for_delivery', label: 'خرج للتوصيل', badgeClass: 'badge-info' },
  { key: 'delivered', label: 'تم التسليم', badgeClass: 'badge-success' },
  { key: 'cancelled', label: 'ملغي', badgeClass: 'badge-danger' },
];

export const ORDER_STATUS_MAP = Object.fromEntries(
  ORDER_STATUS_LIST.map((item) => [item.key, item])
);

export const ACTIVE_ORDER_STEPS = [
  { key: 'new', label: 'طلب جديد' },
  { key: 'preparing', label: 'جاري التجهيز' },
  { key: 'out_for_delivery', label: 'خرج للتوصيل' },
  { key: 'delivered', label: 'تم التسليم' },
];

export function formatPrice(amount) {
  return `${Number(amount || 0).toLocaleString('ar-EG')} ج.م`;
}

export function formatDate(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildGoogleMapsUrl(lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return '';
  return `https://www.google.com/maps?q=${latNum.toFixed(6)},${lngNum.toFixed(6)}`;
}
