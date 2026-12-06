import { NextResponse } from 'next/server';

const buckets = global.halawianoRateLimitBuckets || new Map();
global.halawianoRateLimitBuckets = buckets;
let lastCleanupAt = global.halawianoRateLimitLastCleanup || 0;

/**
 * محدد معدل الطلبات (Sliding Window Rate Limiter) وفق توصيات OWASP
 */
export function checkRateLimit({ key, limit, windowMs }) {
  const now = Date.now();
  const windowStart = now - windowMs;

  // تنظيف دوري للمفاتيح المنتهية بفاصل زمني لتجنب التكرار في كل طلب تحت الضغط العالي
  if (buckets.size > 2000 && now - lastCleanupAt > 30000) {
    lastCleanupAt = now;
    global.halawianoRateLimitLastCleanup = now;
    for (const [k, timestamps] of buckets.entries()) {
      const active = timestamps.filter((t) => t > windowStart);
      if (active.length === 0) buckets.delete(k);
      else buckets.set(k, active);
    }
  }

  const existing = buckets.get(key) || [];
  const valid = existing.filter((t) => t > windowStart);

  if (valid.length >= limit) {
    const oldest = valid[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: 'تم تجاوز الحد المسموح من المحاولات. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfterSec) },
        }
      ),
    };
  }

  valid.push(now);
  buckets.set(key, valid);
  return { allowed: true, response: null };
}
