import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  const limit = Math.min(parseInt(searchParams.get('limit') || '8', 10) || 8, 20);

  if (q.length < 2) {
    return NextResponse.json({ mobiles: [], brands: [], posts: [] });
  }

  const [mobiles, brands, posts] = await Promise.all([
    prisma.mobile.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { chipset: { contains: q, mode: 'insensitive' } },
          { brand: { name: { contains: q, mode: 'insensitive' } } },
        ],
      },
      take: limit,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        ram: true,
        storage: true,
        brand: { select: { name: true, slug: true } },
        images: {
          take: 1,
          orderBy: { sortOrder: 'asc' },
          select: { url: true },
        },
      },
    }),
    prisma.brand.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      take: 5,
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true, logo: true },
    }),
    prisma.blogPost.findMany({
      where: {
        published: true,
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { excerpt: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 4,
      select: { id: true, title: true, slug: true, excerpt: true },
    }),
  ]);

  // Avoid shipping huge data: URLs in suggestion payloads
  const leanMobiles = mobiles.map((m) => ({
    ...m,
    images: m.images.map((img) => ({
      url: img.url?.startsWith('data:') ? null : img.url,
    })),
  }));

  const leanBrands = brands.map((b) => ({
    ...b,
    logo: b.logo?.startsWith('data:') ? null : b.logo,
  }));

  return NextResponse.json({ mobiles: leanMobiles, brands: leanBrands, posts });
}
