import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getCloudinary, isCloudinaryConfigured } from '@/lib/cloudinary';
import { getClientIp, verifySameOrigin } from '@/lib/security';
import { checkRateLimit } from '@/lib/rateLimit';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export async function POST(request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const ip = getClientIp(request);
  const rate = checkRateLimit({
    key: `upload:${user._id}:${ip}`,
    limit: 20,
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
        { error: 'يرجى اختيار صورة لرفعها.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'يُسمح فقط بصور JPEG أو PNG أو WebP أو AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'يجب ألا يتجاوز حجم الصورة 5 ميجابايت.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const cloudinary = getCloudinary();

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'halawiano/products',
          resource_type: 'image',
        },
        (err, result) => {
          if (err) reject(err);
          else resolve(result);
        }
      );
      stream.end(buffer);
    });

    return NextResponse.json({ url: uploadResult.secure_url });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'تعذر رفع الصورة في الوقت الحالي.' },
      { status: 500 }
    );
  }
}
