import { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { RemoteImage } from '@/components/ui/RemoteImage';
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

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const brand = await prisma.brand.findUnique({ where: { slug: params.slug } });
  if (!brand) return { title: 'Brand Not Found' };
  const title = brand.metaTitle || `${brand.name} Mobile Phones Price in Pakistan`;
  const description = brand.metaDesc || `All ${brand.name} mobile phones with latest prices in Pakistan. Compare ${brand.name} smartphones, specs and features.`;
  const hasFilters = Object.entries(searchParams).some(([key, value]) => key !== 'page' && Boolean(value));
  return {
    title,
    description,
    openGraph: { title, description },
    alternates: { canonical: `/brand/${brand.slug}` },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

const PER_PAGE = 24;

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = await prisma.brand.findUnique({ where: { slug: params.slug } });
  if (!brand) notFound();

  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const where = buildMobileWhere(searchParams, brand.id);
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
    return qs ? `/brand/${brand.slug}?${qs}` : `/brand/${brand.slug}`;
  };

  return (
    <div className="container" style={{ padding: '24px 16px 48px' }}>
      <nav className="breadcrumb">
        <Link href="/">Home</Link><span className="breadcrumb__sep">›</span>
        <Link href="/shop">Shop</Link><span className="breadcrumb__sep">›</span>
        <span>{brand.name}</span>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, padding: 24, background: 'var(--surface)', borderRadius: 'var(--r-xl)', border: '1px solid var(--border)' }}>
        {brand.logo && (
          <RemoteImage src={brand.logo} alt={brand.name} width={80} height={80} style={{ objectFit: 'contain' }} />
        )}
        <div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>{brand.name} Mobiles Price in Pakistan</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginTop: 4 }}>
            {total} phones match • Updated daily
          </p>
          {brand.description && <p style={{ color: 'var(--text-2)', marginTop: 8, fontSize: '0.875rem' }}>{brand.description}</p>}
        </div>
      </div>

      <p style={{ color: 'var(--text-2)', marginBottom: 24, lineHeight: 1.8, fontSize: '0.9rem' }}>
        Browse all {brand.name} mobile phones available in Pakistan with latest prices. We provide daily updated prices,
        full specifications, user reviews and price history for all {brand.name} smartphones. Find the best {brand.name} phone
        that fits your budget.
      </p>

      <div className="shop-layout">
        <Suspense fallback={<aside className="filter-sidebar">Loading filters…</aside>}>
          <ShopFilters
            brands={brands}
            totalResults={total}
            hideBrand
            basePath={`/brand/${brand.slug}`}
          />
        </Suspense>

        <div className="shop-results">
          {mobiles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-2)' }}>
              No phones found for {brand.name} with these filters.
            </div>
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
        name: `${brand.name} Mobile Phones Price in Pakistan`,
        numberOfItems: total,
        itemListElement: mobiles.slice(0, 10).map((m, i) => ({
          '@type': 'ListItem', position: i + 1, name: m.name,
          url: `${process.env.NEXT_PUBLIC_SITE_URL}/mobile/${m.slug}`,
        })),
      }) }} />
    </div>
  );
}
