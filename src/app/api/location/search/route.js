import { NextResponse } from 'next/server';
import { formatNominatimEntry, signLocationToken } from '@/lib/location';
import { getClientIp, sanitizeText } from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';

export async function GET(request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `geo-search:${ip}`,
    limit: 40,
    windowMs: 60 * 1000,
  });
  if (!rate.allowed) return rate.response;

  const { searchParams } = new URL(request.url);
  const q = sanitizeText(searchParams.get('q') || '', 120);
  const lang = searchParams.get('lang') === 'en' ? 'en' : 'ar';

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=eg&accept-language=${lang}&q=${encodeURIComponent(
      q
    )}`;

    const res = await fetch(nominatimUrl, {
      headers: {
        'User-Agent': 'HalawianoPatisserie/1.0 (https://halawiano.local)',
        Accept: 'application/json',
      },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (res.ok) {
      const rows = await res.json();
      const formatted = Array.isArray(rows)
        ? rows.map(formatNominatimEntry).filter(Boolean)
        : [];
      if (formatted.length > 0) {
        return NextResponse.json({ results: formatted });
      }
    }

    // احتياط عبر Photon عند عدم توفر نتائج من Nominatim
    const photonRes = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=30.0444&lon=31.2357`,
      { signal: controller.signal, cache: 'no-store' }
    );
    if (photonRes.ok) {
      const pData = await photonRes.json();
      const features = Array.isArray(pData?.features) ? pData.features : [];
      const mapped = features
        .filter((f) => f?.geometry?.coordinates?.length === 2)
        .map((f) => {
          const [lng, lat] = f.geometry.coordinates;
          const p = f.properties || {};
          const parts = [p.name || p.street, p.district || p.county, p.city || p.state]
            .map((x) => sanitizeText(String(x || ''), 80))
            .filter(Boolean);
          const formattedAddress = Array.from(new Set(parts)).join('، ');
          if (!formattedAddress) return null;
          return {
            formattedAddress,
            city: sanitizeText(String(p.city || p.state || ''), 60),
            district: sanitizeText(String(p.district || ''), 60),
            lat: Number(Number(lat).toFixed(6)),
            lng: Number(Number(lng).toFixed(6)),
            locationToken: signLocationToken({ lat, lng, formattedAddress }),
          };
        })
        .filter(Boolean);

      return NextResponse.json({ results: mapped });
    }

    return NextResponse.json({ results: [] });
  } catch {
    return NextResponse.json({ results: [] });
  } finally {
    clearTimeout(timeout);
  }
}
