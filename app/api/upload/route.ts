import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { cloudinary, configureCloudinary } from '@/lib/cloudinary';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get('file') as File;
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

  try {
    await configureCloudinary();
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'mobiles',
      quality: 'auto',
      fetch_format: 'auto',
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (error) {
    console.error('Cloudinary image upload failed:', error);
    const message = error instanceof Error ? error.message : 'Image upload failed';
    const status = message.startsWith('Cloudinary is not configured') ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
