import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireUser, sanitizeUser } from '@/lib/auth';
import User from '@/models/User';
import { getCloudinary, isCloudinaryConfigured } from '@/lib/cloudinary';
import { getClientIp, verifySameOrigin } from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';
import { logAuditEvent } from '@/lib/audit';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 ميجابايت
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `avatar:${user._id}:${ip}`,
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) return rate.response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          'إعدادات Cloudinary غير مضافة بعد في ملف .env.local (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).',
      },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'يرجى اختيار صورة صالحة.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'يُسمح فقط بصور JPEG أو PNG أو WebP أو AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: 'يجب ألا يتجاوز حجم الصورة الشخصية 2 ميجابايت.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const cloudinary = getCloudinary();

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'halawiano/avatars',
          resource_type: 'image',
          transformation: [
            { width: 400, height: 400, crop: 'fill', gravity: 'face' },
          ],
        },
        (err, result) => {
          if (err) reject(err);
          else resolve(result);
        }
      );
      stream.end(buffer);
    });

    await connectDB();
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { avatar: uploadResult.secure_url },
      { new: true }
    );

    await logAuditEvent({
      action: 'USER_AVATAR_UPDATED',
      actorId: user._id,
      actorRole: user.role,
      targetType: 'User',
      targetId: user._id,
      details: 'تحديث الصورة الشخصية للمستخدم',
      ip,
    });

    return NextResponse.json({
      avatar: uploadResult.secure_url,
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return NextResponse.json(
      { error: 'تعذر رفع الصورة الشخصية في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
