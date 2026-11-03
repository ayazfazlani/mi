import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const category = await prisma.category.update({
    where: { id: params.id },
    data: {
      name: body.name,
      slug: body.slug,
      type: body.type,
      minPrice: body.minPrice ? parseInt(body.minPrice) : null,
      maxPrice: body.maxPrice ? parseInt(body.maxPrice) : null,
      description: body.description,
      icon: body.icon,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  return NextResponse.json(category);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await prisma.category.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
