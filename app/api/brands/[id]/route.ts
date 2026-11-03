import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { normalizeImageUrl } from '@/lib/utils';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const brand = await prisma.brand.update({
    where: { id: params.id },
    data: {
      name: body.name,
      logo: normalizeImageUrl(body.logo) || null,
      description: body.description,
      metaTitle: body.metaTitle,
      metaDesc: body.metaDesc,
      featured: body.featured ?? false,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(brand);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await prisma.brand.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
