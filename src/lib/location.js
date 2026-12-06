import crypto from 'node:crypto';
import { sanitizeText } from '@/lib/security';

const LOCATION_HMAC_SECRET =
  process.env.JWT_SECRET || 'halawiano-dev-location-hmac-key';

export function signLocationToken({ lat, lng, formattedAddress }) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  const cleanAddr = sanitizeText(String(formattedAddress || ''), 280);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || !cleanAddr) {
    return '';
  }
  const payload = `${latNum.toFixed(6)},${lngNum.toFixed(6)}|${cleanAddr}`;
  return crypto
    .createHmac('sha256', LOCATION_HMAC_SECRET)
    .update(payload)
    .digest('hex');
}

export function verifyLocationPayload({
  lat,
  lng,
  formattedAddress,
  locationToken,
}) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  const cleanAddr = sanitizeText(String(formattedAddress || ''), 280);
  const tokenStr = String(locationToken || '').trim();

  if (
    !Number.isFinite(latNum) ||
    !Number.isFinite(lngNum) ||
    latNum < -90 ||
    latNum > 90 ||
    lngNum < -180 ||
    lngNum > 180 ||
    cleanAddr.length < 4 ||
    !/^[a-f0-9]{64}$/i.test(tokenStr)
  ) {
    return { valid: false };
  }

  const expected = signLocationToken({
    lat: latNum,
    lng: lngNum,
    formattedAddress: cleanAddr,
  });

  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(tokenStr, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }

  return {
    valid: true,
    lat: Number(latNum.toFixed(6)),
    lng: Number(lngNum.toFixed(6)),
    formattedAddress: cleanAddr,
  };
}

export function formatNominatimEntry(item) {
  if (!item) return null;
  const lat = Number(item.lat);
  const lng = Number(item.lon ?? item.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const addr = item.address || {};
  const parts = [
    addr.road || addr.pedestrian || addr.residential || addr.amenity || item.name,
    addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district,
    addr.city || addr.town || addr.village || addr.state,
  ]
    .map((p) => sanitizeText(String(p || ''), 90))
    .filter(Boolean);

  const uniqueParts = Array.from(new Set(parts));
  const formattedAddress =
    uniqueParts.length >= 2
      ? uniqueParts.join('، ')
      : sanitizeText(String(item.display_name || ''), 240);

  if (!formattedAddress) return null;

  return {
    formattedAddress,
    city: sanitizeText(String(addr.city || addr.town || addr.state || ''), 60),
    district: sanitizeText(String(addr.suburb || addr.neighbourhood || ''), 60),
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    locationToken: signLocationToken({ lat, lng, formattedAddress }),
  };
}

export function buildGoogleMapsUrl(lat, lng) {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return '';
  return `https://www.google.com/maps?q=${latNum.toFixed(6)},${lngNum.toFixed(6)}`;
}
