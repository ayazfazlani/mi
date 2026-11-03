import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSlug, normalizeImageUrl } from '@/lib/utils';

export async function GET() {
  const brands = await prisma.brand.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { mobiles: true } } },
  });
  return NextResponse.json(brands);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const slug = body.slug || generateSlug(body.name);

  const brand = await prisma.brand.create({
    data: {
      name: body.name,
      slug,
      logo: normalizeImageUrl(body.logo) || null,
      description: body.description,
      metaTitle: body.metaTitle,
      metaDesc: body.metaDesc,
      featured: body.featured ?? false,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(brand, { status: 201 });
}
