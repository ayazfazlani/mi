import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { PhoneGallery } from '@/components/phone/PhoneGallery';
import { PriceHistoryChart } from '@/components/phone/PriceHistoryChart';
import { PhoneCard } from '@/components/phone/PhoneCard';
import { CompareButton } from '@/components/phone/CompareButton';
import { ProductTabs } from '@/components/phone/ProductTabs';
import { DetailCompareBar } from '@/components/phone/DetailCompareBar';
import { formatPKR } from '@/lib/utils';
import Link from 'next/link';

export const revalidate = 3600;

interface Props { params: { slug: string }; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mobile = await prisma.mobile.findUnique({
    where: { slug: params.slug },
    include: { brand: true, images: { where: { isPrimary: true }, take: 1 } },
  });
  if (!mobile) return { title: 'Phone Not Found' };

  const title = mobile.metaTitle || `${mobile.name} Price in Pakistan - ${mobile.brand.name}`;
  const description = mobile.metaDesc || `${mobile.name} price in Pakistan is ${formatPKR(mobile.price)}. Check full specs, camera, battery, RAM and latest price of ${mobile.name} in Pakistan.`;
  const image = mobile.ogImage || mobile.images[0]?.url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image, alt: mobile.name }] : [],
      type: 'website',
    },
    alternates: {
      canonical: `/mobile/${params.slug}`,
    },
  };
}

export default async function MobileDetailPage({ params }: Props) {
  const mobile = await prisma.mobile.findUnique({
    where: { slug: params.slug },
    include: {
      brand: true,
      images: { orderBy: { sortOrder: 'asc' } },
      reviews: { where: { approved: true }, orderBy: { createdAt: 'desc' }, take: 10 },
      priceHistory: { orderBy: { date: 'asc' } },
      categories: { include: { category: true } },
    },
  });

  if (!mobile) notFound();

  const related = await prisma.mobile.findMany({
    where: { brandId: mobile.brandId, id: { not: mobile.id } },
    take: 5,
    include: {
      brand: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
    orderBy: { createdAt: 'desc' },
  });

  const avgRating = mobile.reviews.length
    ? mobile.reviews.reduce((s, r) => s + r.rating, 0) / mobile.reviews.length
    : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.themobile.sbs';
  const productImages = [
    mobile.ogImage,
    ...mobile.images.map((image) => image.url),
  ].filter((url): url is string => Boolean(url && !url.startsWith('data:')));

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: mobile.name,
    description: mobile.description || `${mobile.name} mobile phone price in Pakistan`,
    ...(productImages.length > 0 ? { image: productImages } : {}),
    brand: { '@type': 'Brand', name: mobile.brand.name },
    sku: mobile.id,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'PKR',
      price: mobile.price,
      availability: mobile.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: new URL(`/mobile/${mobile.slug}`, siteUrl).toString(),
    },
    ...(avgRating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: avgRating.toFixed(1),
        reviewCount: mobile.reviews.length,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };

  const fullSpecs = mobile.fullSpecs as Record<string, string | Record<string, string>> | null;
  const updatedDate = new Intl.DateTimeFormat('en-PK', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(mobile.updatedAt));
  const whatsappUrl = `https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+923001234567').replace(/\D/g, '')}?text=${encodeURIComponent(`I'm interested in ${mobile.name}`)}`;

  const compareItem = {
    id: mobile.id,
    name: mobile.name,
    slug: mobile.slug,
    price: mobile.price,
    brand: mobile.brand.name,
    image: mobile.images[0]?.url?.startsWith('data:') ? null : mobile.images[0]?.url || null,
  };

  const quickSpecs = [
    mobile.ram ? { label: 'RAM', value: mobile.ram } : null,
    mobile.storage ? { label: 'Storage', value: mobile.storage } : null,
    mobile.mainCamera ? { label: 'Camera', value: mobile.mainCamera } : null,
    mobile.battery ? { label: 'Battery', value: mobile.battery } : null,
    mobile.refreshRate ? { label: 'Refresh', value: mobile.refreshRate } : null,
    mobile.charging ? { label: 'Charging', value: mobile.charging } : null,
    mobile.chipset ? { label: 'Chipset', value: mobile.chipset } : null,
    mobile.os ? { label: 'OS', value: mobile.os } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', siteUrl).toString() },
          { '@type': 'ListItem', position: 2, name: 'New Mobile', item: new URL('/shop', siteUrl).toString() },
          { '@type': 'ListItem', position: 3, name: mobile.name },
        ],
      }) }} />

      <div className="container" style={{ padding: '8px 12px 88px' }}>
        <nav className="breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb__sep">›</span>
          <Link href="/shop">New Mobile</Link>
          <span className="breadcrumb__sep">›</span>
          <span>{mobile.name}</span>
        </nav>

        <div className="show-mobile" style={{ marginBottom: 10 }}>
          <h1 style={{ fontSize: '1.15rem' }}>{mobile.name}</h1>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: 2 }}>
            Updated: {updatedDate}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, alignItems: 'start' }}>
              <div>
                <PhoneGallery images={mobile.images} name={mobile.name} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: '0.75rem', color: 'var(--text-2)' }}>
                  By <Link href={`/brand/${mobile.brand.slug}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>{mobile.brand.name}</Link>
                </div>
              </div>

              <div>
                <div className="hide-mobile">
                  <h1>{mobile.name}</h1>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 2 }}>
                    Updated: {updatedDate}
                  </p>
                </div>

                <div className="spec-row-list" style={{ marginTop: 12 }}>
                  {mobile.mainCamera && (
                    <div className="spec-row">
                      <div className="spec-row__icon">📷</div>
                      <div className="spec-row__text">
                        <strong>{mobile.mainCamera.includes('Dual') || mobile.mainCamera.includes('Triple') || mobile.mainCamera.includes('Quad') ? mobile.mainCamera : `Single Camera: ${mobile.mainCamera}`}</strong>
                        <span>{mobile.selfieCamera ? `${mobile.selfieCamera} Selfie` : ''}</span>
                      </div>
                    </div>
                  )}
                  {mobile.ram && (
                    <div className="spec-row">
                      <div className="spec-row__icon">💾</div>
                      <div className="spec-row__text">
                        <strong>{mobile.ram} RAM</strong>
                        <span>{mobile.storage || ''} Storage</span>
                      </div>
                    </div>
                  )}
                  {mobile.display && (
                    <div className="spec-row">
                      <div className="spec-row__icon">📱</div>
                      <div className="spec-row__text">
                        <strong>{mobile.display}</strong>
                        <span>{mobile.refreshRate || ''}</span>
                      </div>
                    </div>
                  )}
                  {mobile.battery && (
                    <div className="spec-row">
                      <div className="spec-row__icon">🔋</div>
                      <div className="spec-row__text">
                        <strong>{mobile.battery}</strong>
                        <span>{mobile.charging || ''}</span>
                      </div>
                    </div>
                  )}
                  {mobile.chipset && (
                    <div className="spec-row">
                      <div className="spec-row__icon">🎮</div>
                      <div className="spec-row__text">
                        <strong>{mobile.gaming || 'Chipset'}</strong>
                        <span>{mobile.chipset}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ margin: '10px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`stock-indicator ${mobile.inStock ? 'in-stock' : 'out-stock'}`}>
                    {mobile.inStock ? 'In stock' : 'Out of stock'}
                  </span>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--price-color)' }}>
                      {formatPKR(mobile.price)}
                    </span>
                    {mobile.oldPrice && (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-3)', textDecoration: 'line-through' }}>
                        {formatPKR(mobile.oldPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-full">
                    Buy Now
                  </a>
                  <CompareButton item={compareItem} variant="primary" label="Add to Compare" />
                </div>
              </div>
            </div>

            {mobile.priceHistory.length > 0 && (
              <PriceHistoryChart
                priceHistory={mobile.priceHistory.map(p => ({ price: p.price, date: p.date.toISOString(), note: p.note }))}
                mobileName={mobile.name}
                currentPrice={mobile.price}
              />
            )}

            <div id="product-tabs">
              <ProductTabs
                name={mobile.name}
                description={mobile.description}
                fullSpecs={fullSpecs}
                reviews={mobile.reviews}
                avgRating={avgRating}
                quickSpecs={quickSpecs}
              />
            </div>

            {related.length > 0 && (
              <div>
                <h2 style={{ marginBottom: 12, fontSize: '1.1rem' }}>More from {mobile.brand.name}</h2>
                <div className="phones-grid">
                  {related.map(m => (
                    <PhoneCard key={m.id} id={m.id} name={m.name} slug={m.slug} price={m.price} oldPrice={m.oldPrice}
                      images={m.images} brand={m.brand} ram={m.ram} storage={m.storage} mainCamera={m.mainCamera}
                      battery={m.battery} inStock={m.inStock} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <DetailCompareBar item={compareItem} whatsappUrl={whatsappUrl} />
    </>
  );
}
