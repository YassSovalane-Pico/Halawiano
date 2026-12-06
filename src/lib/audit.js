import { after } from 'next/server';
import { connectDB } from './db';
import AuditLog from '@/models/AuditLog';

/**
 * تسجيل حدث أمني أو إداري في سجل التدقيق دون تعطيل مسار الطلب الأساسي
 */
export async function logAuditEvent({
  action,
  actorId = null,
  actorRole = 'anonymous',
  targetType = '',
  targetId = '',
  details = '',
  ip = '',
}) {
  try {
    await connectDB();
    await AuditLog.create({
      action,
      actorId,
      actorRole,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details: String(details || '').slice(0, 400),
      ip: String(ip || '').slice(0, 64),
    });
  } catch (err) {
    console.error('AuditLog write error:', err);
  }
}

/**
 * جدولة تسجيل حدث التدقيق بعد إرسال الاستجابة عبر Next.js after()
 */
export function queueAuditEvent(eventData) {
  try {
    after(() => logAuditEvent(eventData));
  } catch {
    void logAuditEvent(eventData);
  }
}
