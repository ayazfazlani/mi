import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';

type MobileImageInput = {
  url: string;
  publicId?: string | null;
  alt?: string | null;
};

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const mobile = await prisma.mobile.findUnique({
    where: { id: params.id },
    include: {
      brand: true,
      images: { orderBy: { sortOrder: 'asc' } },
      priceHistory: { orderBy: { date: 'asc' } },
      reviews: { where: { approved: true } },
    },
  });
  if (!mobile) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(mobile);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const prevMobile = await prisma.mobile.findUnique({ where: { id: params.id } });

  const mobile = await prisma.mobile.update({
    where: { id: params.id },
    data: {
      name: body.name,
      slug: body.slug || generateSlug(body.name),
      brandId: body.brandId,
      price: parseInt(body.price),
      oldPrice: body.oldPrice ? parseInt(body.oldPrice) : null,
      description: body.description,
      inStock: body.inStock ?? true,
      featured: body.featured ?? false,
      isNew: body.isNew ?? false,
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

  // Log price change in history
  if (prevMobile && prevMobile.price !== parseInt(body.price)) {
    await prisma.priceHistory.create({
      data: { mobileId: params.id, price: parseInt(body.price), note: 'Price updated' },
    });
  }

  // Re-sync images if provided
  if (body.images) {
    await prisma.mobileImage.deleteMany({ where: { mobileId: params.id } });
    if (body.images.length > 0) {
      await prisma.mobileImage.createMany({
        data: body.images.map((img: MobileImageInput, i: number) => ({
          mobileId: params.id,
          url: img.url,
          publicId: img.publicId,
          alt: img.alt || body.name,
          isPrimary: i === 0,
          sortOrder: i,
        })),
      });
    }
  }

  return NextResponse.json(mobile);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await prisma.mobile.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
