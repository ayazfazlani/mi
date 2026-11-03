import { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { PhoneCard } from '@/components/phone/PhoneCard';
import { ShopFilters } from '@/components/phone/ShopFilters';
import {
  ShopFilterValues,
  buildMobileWhere,
  buildOrderBy,
  filtersToParams,
} from '@/lib/shop-filters';

export const revalidate = 3600;

interface Props {
  params: { slug: string };
  searchParams: ShopFilterValues;
}

const PRICE_MAP: Record<string, { min: number; max: number; label: string }> = {
  '10k-20k':    { min: 10000,  max: 20000,  label: '10,000 - 20,000' },
  '20k-30k':    { min: 20000,  max: 30000,  label: '20,000 - 30,000' },
  '30k-50k':    { min: 30000,  max: 50000,  label: '30,000 - 50,000' },
  '50k-80k':    { min: 50000,  max: 80000,  label: '50,000 - 80,000' },
  '80k-100k':   { min: 80000,  max: 100000, label: '80,000 - 1,00,000' },
  '100k-150k':  { min: 100000, max: 150000, label: '1,00,000 - 1,50,000' },
  '150k-200k':  { min: 150000, max: 200000, label: '1,50,000 - 2,00,000' },
  '200k-500k':  { min: 200000, max: 500000, label: '2,00,000 - 5,00,000' },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const priceRange = PRICE_MAP[params.slug];
  const cat = await prisma.category.findUnique({ where: { slug: params.slug } });
  const name = cat?.name || (priceRange ? `Mobile Phones PKR ${priceRange.label}` : params.slug);
  const title = cat?.metaTitle || `${name} Price in Pakistan 2025`;
  const desc = cat?.metaDesc || `Best mobile phones ${priceRange ? `between PKR ${priceRange.label}` : ''} available in Pakistan. Compare specs and prices.`;
  return { title, description: desc, openGraph: { title, description: desc } };
}

const PER_PAGE = 24;

export default async function CategoryPage({ params, searchParams }: Props) {
  const priceRange = PRICE_MAP[params.slug];
  const cat = await prisma.category.findUnique({ where: { slug: params.slug } });

  let heading = cat?.name || params.slug;
  let baseMin: string | undefined;
  let baseMax: string | undefined;

  if (params.slug === 'keypad') {
    heading = 'Keypad Mobile Phones Price in Pakistan';
  } else if (priceRange) {
    heading = `Mobile Phones PKR ${priceRange.label} - Price in Pakistan`;
    baseMin = String(priceRange.min);
    baseMax = String(priceRange.max);
  } else if (cat) {
    if (cat.minPrice != null) baseMin = String(cat.minPrice);
    if (cat.maxPrice != null) baseMax = String(cat.maxPrice);
  } else {
    notFound();
  }

  // Category price bounds are defaults; URL filters can narrow further within range
  const filters: ShopFilterValues = {
    ...searchParams,
    min: searchParams.min || baseMin,
    max: searchParams.max || baseMax,
  };

  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const where = buildMobileWhere(filters);
  const orderBy = buildOrderBy(searchParams.sort);

  const [mobiles, total, brands] = await Promise.all([
    prisma.mobile.findMany({
      where,
      take: PER_PAGE,
      skip: (page - 1) * PER_PAGE,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: 'asc' }, take: 1 },
        priceHistory: { orderBy: { date: 'desc' }, take: 2 },
      },
      orderBy,
    }),
    prisma.mobile.count({ where }),
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const pageParams = filtersToParams({ ...searchParams, page: undefined });

  const pageHref = (p: number) => {
    const paramsQs = new URLSearchParams(pageParams.toString());
    if (p > 1) paramsQs.set('page', String(p));
    else paramsQs.delete('page');
    const qs = paramsQs.toString();
    return qs ? `/category/${params.slug}?${qs}` : `/category/${params.slug}`;
  };

  return (
    <div className="container" style={{ padding: '24px 16px 48px' }}>
      <nav className="breadcrumb">
        <Link href="/">Home</Link><span className="breadcrumb__sep">›</span>
        <Link href="/shop">Shop</Link><span className="breadcrumb__sep">›</span>
        <span>{heading}</span>
      </nav>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', marginBottom: 8 }}>{heading}</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>
          {total} phones found • Prices updated daily
        </p>
        {priceRange && (
          <p style={{ color: 'var(--text-2)', marginTop: 10, lineHeight: 1.8, fontSize: '0.875rem' }}>
            Looking for the best mobile phones in the PKR {priceRange.label} price range in Pakistan?
            We&apos;ve compiled the latest phones with full specs, user reviews and price history.
            Find your perfect smartphone within your budget.
          </p>
        )}
      </div>

      <div className="shop-layout">
        <Suspense fallback={<aside className="filter-sidebar">Loading filters…</aside>}>
          <ShopFilters
            brands={brands}
            totalResults={total}
            basePath={`/category/${params.slug}`}
          />
        </Suspense>

        <div className="shop-results">
          {mobiles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-2)' }}>No phones in this range yet.</div>
          ) : (
            <div className="phones-grid">
              {mobiles.map((m) => {
                const hist = m.priceHistory;
                const priceDrop = hist.length >= 2 && hist[0].price < hist[1].price
                  ? Math.round(((hist[1].price - hist[0].price) / hist[1].price) * 100) : null;
                return (
                  <PhoneCard
                    key={m.id}
                    id={m.id}
                    name={m.name}
                    slug={m.slug}
                    price={m.price}
                    oldPrice={m.oldPrice}
                    images={m.images}
                    brand={m.brand}
                    ram={m.ram}
                    storage={m.storage}
                    mainCamera={m.mainCamera}
                    battery={m.battery}
                    inStock={m.inStock}
                    isNew={m.isNew}
                    priceDrop={priceDrop}
                  />
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              {page > 1 && <Link href={pageHref(page - 1)} className="pagination__btn">‹</Link>}
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
                <Link key={p} href={pageHref(p)} className={`pagination__btn ${p === page ? 'active' : ''}`}>{p}</Link>
              ))}
              {page < totalPages && <Link href={pageHref(page + 1)} className="pagination__btn">›</Link>}
            </div>
          )}
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: heading,
        numberOfItems: total,
        itemListElement: mobiles.slice(0, 10).map((m, i) => ({
          '@type': 'ListItem', position: i + 1, name: m.name,
          url: `${process.env.NEXT_PUBLIC_SITE_URL}/mobile/${m.slug}`,
        })),
      }) }} />
    </div>
  );
}
