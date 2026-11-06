import { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { PhoneCard } from '@/components/phone/PhoneCard';
import { ShopFilters } from '@/components/phone/ShopFilters';
import { BrandStrip } from '@/components/brand/BrandStrip';
import {
  ShopFilterValues,
  buildMobileWhere,
  buildOrderBy,
  filtersToParams,
} from '@/lib/shop-filters';

export const revalidate = 1800;

type SearchParams = ShopFilterValues;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const brand = searchParams.brand || '';
  const hasFilters = Object.entries(searchParams).some(([key, value]) => key !== 'page' && Boolean(value));
  const title = brand
    ? `${brand} Mobile Phones Price in Pakistan`
    : 'All Mobile Phones Price in Pakistan - Latest Smartphones';
  return {
    title,
    description: `Browse ${brand ? brand + ' ' : ''}mobile phone prices in Pakistan. Compare specs, features and buy online. Updated daily prices.`,
    alternates: { canonical: '/shop' },
    ...(hasFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

const PER_PAGE = 24;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const where = buildMobileWhere(searchParams);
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
    const params = new URLSearchParams(pageParams.toString());
    if (p > 1) params.set('page', String(p));
    else params.delete('page');
    const qs = params.toString();
    return qs ? `/shop?${qs}` : '/shop';
  };

  return (
    <div className="container" style={{ padding: '24px 16px' }}>
      <nav className="breadcrumb">
        <Link href="/">Home</Link>
        <span className="breadcrumb__sep">›</span>
        <span>Shop All Mobiles</span>
      </nav>

      <div className="shop-layout">
        <Suspense fallback={<aside className="filter-sidebar">Loading filters…</aside>}>
          <ShopFilters brands={brands} totalResults={total} />
        </Suspense>

        <div className="shop-results">
          <div className="shop-results__head">
            <h1 className="shop-results__title">All Mobile Phones</h1>
            <p className="shop-results__meta">
              {total === 0
                ? 'No phones match these filters'
                : <>Showing <strong>{(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)}</strong> of <strong>{total}</strong> phones</>}
            </p>
          </div>

          <BrandStrip
            brands={brands}
            activeSlug={searchParams.brand}
            shopFilter
            alwaysVisible
            className="brand-rail--shop"
            title="Browse Brands"
          />

          {mobiles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-2)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>😔</div>
              <h3>No phones found</h3>
              <p>Try adjusting your filters</p>
              <Link href="/shop" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="phones-grid">
              {mobiles.map((m) => {
                const hist = m.priceHistory;
                const priceDrop = hist.length >= 2 && hist[0].price < hist[1].price
                  ? Math.round(((hist[1].price - hist[0].price) / hist[1].price) * 100)
                  : null;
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
              {page > 1 && (
                <Link href={pageHref(page - 1)} className="pagination__btn">‹</Link>
              )}
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
                <Link key={p} href={pageHref(p)} className={`pagination__btn ${p === page ? 'active' : ''}`}>
                  {p}
                </Link>
              ))}
              {page < totalPages && (
                <Link href={pageHref(page + 1)} className="pagination__btn">›</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
