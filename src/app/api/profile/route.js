import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Order from '@/models/Order';
import {
  hashPassword,
  invalidateUserSessionCache,
  requireUser,
  sanitizeUser,
  verifyPassword,
} from '@/lib/auth';
import {
  asPlainString,
  sanitizeText,
  validateStrongPassword,
  verifySameOrigin,
} from '@/lib/security';
import { verifyLocationPayload } from '@/lib/location';

export async function GET() {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const orders = await Order.find({ userId: user._id })
      .select('totalAmount status')
      .lean();

    const orderCount = orders.length;
    const totalSpent = orders.reduce(
      (sum, o) => (o.status !== 'cancelled' ? sum + Number(o.totalAmount || 0) : sum),
      0
    );

    return NextResponse.json({
      user: sanitizeUser(user),
      stats: { orderCount, totalSpent },
    });
  } catch (error) {
    console.error('GET /api/profile error:', error);
    return NextResponse.json(
      { error: 'تعذر تحميل بيانات الحساب.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    await connectDB();
    const dbUser = await User.findById(user._id);
    if (!dbUser) {
      return NextResponse.json({ error: 'الحساب غير موجود.' }, { status: 404 });
    }

    if (body.fullName !== undefined) {
      const fullName = sanitizeText(asPlainString(body.fullName), 80);
      if (fullName.length < 2) {
        return NextResponse.json(
          { error: 'يجب ألا يقل الاسم عن حرفين.' },
          { status: 400 }
        );
      }
      dbUser.fullName = fullName;
    }

    if (body.location && typeof body.location === 'object') {
      const verifiedLoc = verifyLocationPayload({
        lat: body.location.lat,
        lng: body.location.lng,
        formattedAddress: body.location.formattedAddress,
        locationToken: body.location.locationToken,
      });
      if (!verifiedLoc.valid) {
        return NextResponse.json(
          { error: 'يرجى اختيار موقعك الافتراضي من الخريطة أو البحث أو GPS.' },
          { status: 400 }
        );
      }
      const details = sanitizeText(asPlainString(body.location.buildingDetails || ''), 120);
      dbUser.defaultAddress = details
        ? `${verifiedLoc.formattedAddress} — ${details}`
        : verifiedLoc.formattedAddress;
      dbUser.defaultLat = verifiedLoc.lat;
      dbUser.defaultLng = verifiedLoc.lng;
      dbUser.defaultAddressVerified = true;
    }

    // السماح بحذف الصورة الشخصية عند تمرير نص فارغ
    if (body.avatar === '') {
      dbUser.avatar = '';
    }

    const newPassword = asPlainString(body.newPassword);
    if (newPassword) {
      const currentPassword = asPlainString(body.currentPassword);
      const passwordError = validateStrongPassword(newPassword);
      if (passwordError) {
        return NextResponse.json({ error: passwordError }, { status: 400 });
      }
      const isValid = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: 'كلمة المرور الحالية غير صحيحة.' },
          { status: 400 }
        );
      }
      dbUser.passwordHash = await hashPassword(newPassword);
    }

    await dbUser.save();
    invalidateUserSessionCache(user._id);
    return NextResponse.json({ user: sanitizeUser(dbUser) });
  } catch (error) {
    console.error('PATCH /api/profile error:', error);
    return NextResponse.json(
      { error: 'تعذر تحديث البيانات في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
