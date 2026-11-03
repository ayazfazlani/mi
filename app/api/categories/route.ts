import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { mobiles: true } } },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const category = await prisma.category.create({
    data: {
      name: body.name,
      slug: body.slug || generateSlug(body.name),
      type: body.type || 'PRICE_RANGE',
      minPrice: body.minPrice ? parseInt(body.minPrice) : null,
      maxPrice: body.maxPrice ? parseInt(body.maxPrice) : null,
      description: body.description,
      metaTitle: body.metaTitle,
      metaDesc: body.metaDesc,
      icon: body.icon,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(category, { status: 201 });
}
