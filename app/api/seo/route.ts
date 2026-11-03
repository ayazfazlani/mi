import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const settings = await prisma.seoSetting.findMany();
  const map: Record<string, string> = {};
  settings.forEach(s => { map[s.key] = s.value; });
  return NextResponse.json(map);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  // Upsert all settings
  const ops = Object.entries(body).map(([key, value]) =>
    prisma.seoSetting.upsert({
      where: { key },
      update: { value: value as string },
      create: { key, value: value as string },
    })
  );
  await Promise.all(ops);
  return NextResponse.json({ success: true });
}
