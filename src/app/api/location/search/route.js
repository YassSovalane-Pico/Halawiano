import { NextResponse } from 'next/server';
import { formatNominatimEntry, signLocationToken } from '@/lib/location';
import { getClientIp, sanitizeText } from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';

const GEO_CACHE_TTL_MS = 10 * 60 * 1000; // 10 دقائق
const GEO_CACHE_MAX_SIZE = 500;
const geoSearchCache = global.halawianoGeoSearchCache || new Map();
global.halawianoGeoSearchCache = geoSearchCache;

function getCachedGeo(key) {
  const entry = geoSearchCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    geoSearchCache.delete(key);
    return null;
  }
  return entry.results;
}

function setCachedGeo(key, results) {
  if (!Array.isArray(results) || results.length === 0) return;
  if (geoSearchCache.size >= GEO_CACHE_MAX_SIZE) {
    const oldestKey = geoSearchCache.keys().next().value;
    if (oldestKey) geoSearchCache.delete(oldestKey);
  }
  geoSearchCache.set(key, {
    results,
    expiresAt: Date.now() + GEO_CACHE_TTL_MS,
  });
}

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

  const cacheKey = `${lang}:${q.toLowerCase()}`;
  const cached = getCachedGeo(cacheKey);
  if (cached) {
    return NextResponse.json(
      { results: cached },
      { headers: { 'Cache-Control': 'public, max-age=300' } }
    );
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
        setCachedGeo(cacheKey, formatted);
        return NextResponse.json(
          { results: formatted },
          { headers: { 'Cache-Control': 'public, max-age=300' } }
        );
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

      setCachedGeo(cacheKey, mapped);
      return NextResponse.json(
        { results: mapped },
        { headers: { 'Cache-Control': 'public, max-age=300' } }
      );
    }

    return NextResponse.json({ results: [] });
  } catch {
    return NextResponse.json({ results: [] });
  } finally {
    clearTimeout(timeout);
  }
}
