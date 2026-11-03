import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import type { Prisma } from '@prisma/client';

type MobileImageInput = {
  url: string;
  publicId?: string | null;
  alt?: string | null;
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const brand = searchParams.get('brand');
  const search = searchParams.get('search');
  const featured = searchParams.get('featured');
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const skip = (page - 1) * limit;

  const where: Prisma.MobileWhereInput = {};
  if (brand) where.brand = { slug: brand };
  if (featured) where.featured = true;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = parseInt(minPrice);
    if (maxPrice) where.price.lte = parseInt(maxPrice);
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { brand: { name: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [mobiles, total] = await Promise.all([
    prisma.mobile.findMany({
      where,
      take: limit,
      skip,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.mobile.count({ where }),
  ]);

  return NextResponse.json({ mobiles, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const slug = body.slug || generateSlug(body.name);

  const mobile = await prisma.mobile.create({
    data: {
      name: body.name,
      slug,
      brandId: body.brandId,
      price: parseInt(body.price),
      oldPrice: body.oldPrice ? parseInt(body.oldPrice) : null,
      description: body.description,
      inStock: body.inStock ?? true,
      featured: body.featured ?? false,
      isNew: body.isNew ?? true,
      mainCamera: body.mainCamera,
      selfieCamera: body.selfieCamera,
      ram: body.ram,
      storage: body.storage,
      display: body.display,
      refreshRate: body.refreshRate,
      battery: body.battery,
      charging: body.charging,
      chipset: body.chipset,
      os: body.os,
      gaming: body.gaming,
      fullSpecs: body.fullSpecs || {},
      metaTitle: body.metaTitle,
      metaDesc: body.metaDesc,
    },
  });

  // Add initial price history
  await prisma.priceHistory.create({
    data: { mobileId: mobile.id, price: parseInt(body.price), note: 'Initial price' },
  });

  // Add images
  if (body.images && body.images.length > 0) {
    await prisma.mobileImage.createMany({
      data: body.images.map((img: MobileImageInput, i: number) => ({
        mobileId: mobile.id,
        url: img.url,
        publicId: img.publicId,
        alt: img.alt || body.name,
        isPrimary: i === 0,
        sortOrder: i,
      })),
    });
  }

  return NextResponse.json(mobile, { status: 201 });
}
