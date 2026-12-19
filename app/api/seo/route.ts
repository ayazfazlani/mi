import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const settings = await prisma.seoSetting.findMany();
  const map: Record<string, string> = {};
  settings.forEach((setting) => {
    if (setting.key !== 'cloudinary_api_secret') {
      map[setting.key] = setting.value;
    }
  });
  map.cloudinary_cloud_name ||= process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || '';
  map.cloudinary_api_key ||= process.env.CLOUDINARY_API_KEY || '';
  map.cloudinary_api_secret_configured = settings.some((setting) => setting.key === 'cloudinary_api_secret' && setting.value)
    || Boolean(process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_URL)
    ? 'true'
    : 'false';
  return NextResponse.json(map);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body: unknown = await req.json();
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Settings must be an object' }, { status: 400 });
  }

  const entries = Object.entries(body).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && entry[0] !== 'cloudinary_api_secret_configured'
  );
  const ops = entries
    .filter(([key, value]) => key !== 'cloudinary_api_secret' || value.trim().length > 0)
    .map(([key, value]) =>
      prisma.seoSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    );
  await Promise.all(ops);
  return NextResponse.json({ success: true });
}
