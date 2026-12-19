import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { cloudinary, configureCloudinary } from '@/lib/cloudinary';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Only image files can be uploaded' }, { status: 415 });
  if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: 'Image must be 10 MB or smaller' }, { status: 413 });

  const folder = formData.get('folder');
  const allowedFolders = ['mobiles', 'brands', 'blog'];
  const uploadFolder = typeof folder === 'string' && allowedFolders.includes(folder) ? folder : 'mobiles';

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;
    await configureCloudinary();
    const result = await cloudinary.uploader.upload(base64, {
      folder: uploadFolder,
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
    const status = message.startsWith('Cloudinary credentials are incomplete') ? 503 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
