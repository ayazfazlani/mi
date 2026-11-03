import { Metadata } from 'next';
import { CompareClient } from '@/components/phone/CompareClient';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const metadata: Metadata = {
  title: 'Compare Mobile Phones - Side by Side Spec Comparison Pakistan',
  description: 'Compare mobile phones side by side in Pakistan. See detailed spec comparison of camera, battery, RAM, display and price. Choose the best phone.',
};

function isJsonObject(value: Prisma.JsonValue): value is Prisma.JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: { ids?: string };
}) {
  const ids = searchParams.ids?.split(',').filter(Boolean).slice(0, 3) || [];

  const comparePhonesRaw = ids.length
    ? await prisma.mobile.findMany({
        where: { id: { in: ids } },
        include: {
          brand: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
      })
    : [];

  comparePhonesRaw.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  const comparePhones = comparePhonesRaw.map((phone) => ({
    ...phone,
    fullSpecs: isJsonObject(phone.fullSpecs) ? phone.fullSpecs : null,
  }));

  const allMobilesRaw = await prisma.mobile.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      brand: { select: { name: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
        select: { url: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  const allMobiles = allMobilesRaw.map((m) => ({
    id: m.id,
    name: m.name,
    slug: m.slug,
    price: m.price,
    brand: m.brand,
    image: m.images[0]?.url?.startsWith('data:') ? null : m.images[0]?.url || null,
  }));

  return <CompareClient comparePhones={comparePhones} allMobiles={allMobiles} />;
}
