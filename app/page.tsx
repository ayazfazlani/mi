import { Metadata } from 'next';
import Link from 'next/link';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { prisma } from '@/lib/prisma';
import { PhoneCard } from '@/components/phone/PhoneCard';
import { BrandStrip } from '@/components/brand/BrandStrip';
import { Prisma } from '@prisma/client';

export const revalidate = 3600;

const homepageMobileInclude = {
  brand: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' }, take: 1 },
  priceHistory: { orderBy: { date: 'desc' }, take: 2 },
} satisfies Prisma.MobileInclude;

const categoryMobileInclude = {
  brand: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: 'asc' }, take: 1 },
} satisfies Prisma.MobileInclude;

type HomepageMobile = Prisma.MobileGetPayload<{
  include: typeof homepageMobileInclude;
}>;
type CategoryMobile = Prisma.MobileGetPayload<{
  include: typeof categoryMobileInclude;
}>;

export async function generateMetadata(): Promise<Metadata> {
  let siteName = 'ZMobile Pakistan';
  let siteDesc = 'Find the latest mobile phones with prices, specs, reviews and price history in Pakistan. Compare phones and get best deals.';
  try {
    const [n, d] = await Promise.all([
      prisma.seoSetting.findUnique({ where: { key: 'site_name' } }),
      prisma.seoSetting.findUnique({ where: { key: 'home_description' } }),
    ]);
    if (n) siteName = n.value;
    if (d) siteDesc = d.value;
  } catch {}
  return {
    title: `${siteName} - New Mobile Price in Pakistan`,
    description: siteDesc,
    openGraph: { title: `${siteName} - New Mobile Price in Pakistan`, description: siteDesc },
    other: {
      'script:ld+json': JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteName,
        url: process.env.NEXT_PUBLIC_SITE_URL,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${process.env.NEXT_PUBLIC_SITE_URL}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      }),
    },
  };
}

const priceCategories = [
  { label: '20,000 - 30,000', slug: '20k-30k', min: 20000, max: 30000 },
  { label: '30,000 - 50,000', slug: '30k-50k', min: 30000, max: 50000 },
  { label: '50,000 - 80,000', slug: '50k-80k', min: 50000, max: 80000 },
  { label: '80,000 - 1,00,000', slug: '80k-100k', min: 80000, max: 100000 },
];

export default async function HomePage() {
  let latestMobiles: HomepageMobile[] = [];
  let brands: Prisma.BrandGetPayload<object>[] = [];
  const categoryPhones: Record<string, CategoryMobile[]> = {};

  try {
    const [latest, brandsData] = await Promise.all([
      prisma.mobile.findMany({
        where: { inStock: true },
        take: 10,
        include: homepageMobileInclude,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, take: 15 }),
    ]);
    latestMobiles = latest;
    brands = brandsData;

    // Fetch phones for each price category
    const catResults = await Promise.all(
      priceCategories.map(cat =>
        prisma.mobile.findMany({
          where: { inStock: true, price: { gte: cat.min, lte: cat.max } },
          take: 7,
          include: categoryMobileInclude,
          orderBy: { createdAt: 'desc' },
        })
      )
    );
    priceCategories.forEach((cat, i) => {
      categoryPhones[cat.slug] = catResults[i];
    });
  } catch {}

  return (
    <div className="container">
      <div className="home-layout">
        {/* Brand sidebar — desktop only */}
        <aside className="hide-mobile">
          <div className="brand-sidebar">
            <Link href="/shop" className="brand-sidebar__item">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
              </svg>
              <span>Shop All</span>
            </Link>
            {brands.map(b => (
              <Link key={b.id} href={`/brand/${b.slug}`} className="brand-sidebar__item">
                {b.logo ? (
                  <RemoteImage src={b.logo} alt={b.name} width={28} height={28} style={{ objectFit: 'contain' }} />
                ) : (
                  <span style={{ width: 28, height: 28, background: 'var(--primary)', color: 'white', fontWeight: 700, fontSize: '0.7rem', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {b.name[0]}
                  </span>
                )}
                <span>{b.name}</span>
              </Link>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <div className="home-content">

          {/* Brands — visible on mobile (desktop uses left sidebar) */}
          <BrandStrip brands={brands} title="Shop by Brand" />

          {/* Latest Mobiles — horizontal scroll */}
          {latestMobiles.length > 0 && (
            <section style={{ marginBottom: 28 }}>
              <div className="section-header">
                <h2 className="section-title">Latest 📱 Mobiles</h2>
                <Link href="/shop" className="section-link">VIEW ALL →</Link>
              </div>
              <div className="phones-scroll">
                {latestMobiles.map(m => {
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
            </section>
          )}

          {/* Price category sections — zmobiles style */}
          {priceCategories.map(cat => {
            const phones = categoryPhones[cat.slug] || [];
            if (phones.length === 0) return null;
            return (
              <section key={cat.slug} style={{ marginBottom: 28 }}>
                <div className="category-label">CATEGORY</div>
                <div className="section-header">
                  <h2 className="section-title">{cat.label}</h2>
                  <Link href={`/category/${cat.slug}`} className="section-link">VIEW ALL →</Link>
                </div>
                <div className="phones-scroll">
                  {phones.map((m) => (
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
                    />
                  ))}
                </div>
              </section>
            );
          })}

        </div>
      </div>
    </div>
  );
}
