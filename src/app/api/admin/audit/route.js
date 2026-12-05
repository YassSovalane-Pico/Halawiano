import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import AuditLog from '@/models/AuditLog';
import '@/models/User';
import { sanitizeText } from '@/lib/security';

export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const action = sanitizeText(searchParams.get('action') || '', 40);

    const filter = {};
    if (action && action !== 'all') {
      filter.action = action;
    }

    const logs = await AuditLog.find(filter)
      .populate('actorId', 'fullName phone')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ logs });
  } catch (error) {
    console.error('GET /api/admin/audit error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل سجل التدقيق الأمني.' },
      { status: 500 }
    );
  }
}
