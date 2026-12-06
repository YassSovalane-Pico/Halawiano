import { NextResponse } from 'next/server';
import { formatNominatimEntry, signLocationToken } from '@/lib/location';
import { getClientIp } from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `geo-reverse:${ip}`,
    limit: 40,
    windowMs: 60 * 1000,
  });
  if (!rate.allowed) return rate.response;

  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));
  const lang = searchParams.get('lang') === 'en' ? 'en' : 'ar';

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return NextResponse.json(
      { error: 'إحداثيات الموقع غير صالحة.' },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=${lang}&lat=${lat}&lon=${lng}`;
    const res = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'HalawianoPatisserie/1.0 (https://halawiano.local)',
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (res.ok) {
      const data = await res.json();
      const formatted = formatNominatimEntry(data);
      if (formatted) {
        return NextResponse.json({ location: formatted });
      }
    }
  } catch {
    // في حال تعذر جلب اسم الشارع نُرجع موقعاً موثقاً بالإحداثيات
  } finally {
    clearTimeout(timeout);
  }

  const fallbackAddress =
    lang === 'en'
      ? `Pinned Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`
      : `موقع محدد على الخريطة (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

  return NextResponse.json({
    location: {
      formattedAddress: fallbackAddress,
      city: '',
      district: '',
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      locationToken: signLocationToken({ lat, lng, formattedAddress: fallbackAddress }),
    },
  });
}
