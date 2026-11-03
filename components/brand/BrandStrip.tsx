import Link from 'next/link';
import { RemoteImage } from '@/components/ui/RemoteImage';

export type BrandStripItem = {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
};

interface Props {
  brands: BrandStripItem[];
  /** Highlight active brand slug (shop filter or brand page) */
  activeSlug?: string;
  /** Link brands to shop?brand=slug instead of /brand/slug */
  shopFilter?: boolean;
  /** Show Shop All tile */
  showShopAll?: boolean;
  title?: string;
  /** Extra class on the section */
  className?: string;
  /** Force visible on all breakpoints (default: mobile-only rail) */
  alwaysVisible?: boolean;
}

export function BrandStrip({
  brands,
  activeSlug,
  shopFilter = false,
  showShopAll = true,
  title = 'Shop by Brand',
  className = '',
  alwaysVisible = false,
}: Props) {
  if (!brands.length) return null;

  const hrefFor = (slug: string) =>
    shopFilter ? `/shop?brand=${encodeURIComponent(slug)}` : `/brand/${slug}`;

  return (
    <section className={`brand-rail ${alwaysVisible ? '' : 'brand-rail--mobile'} ${className}`.trim()}>
      <div className="brand-rail__head">
        <h2 className="brand-rail__title">{title}</h2>
        <Link href="/shop" className="brand-rail__all">
          All brands →
        </Link>
      </div>

      <div className="brand-rail__scroll" role="list">
        {showShopAll && (
          <Link
            href="/shop"
            className={`brand-rail__item ${!activeSlug ? 'is-all' : ''}`}
            role="listitem"
          >
            <span className="brand-rail__logo brand-rail__logo--all">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </span>
            <span className="brand-rail__name">All</span>
          </Link>
        )}

        {brands.map((b) => {
          const active = activeSlug === b.slug;
          return (
            <Link
              key={b.id}
              href={hrefFor(b.slug)}
              className={`brand-rail__item ${active ? 'active' : ''}`}
              role="listitem"
              aria-current={active ? 'page' : undefined}
            >
              <span className="brand-rail__logo">
                {b.logo ? (
                  <RemoteImage
                    src={b.logo}
                    alt={b.name}
                    width={40}
                    height={40}
                    style={{ objectFit: 'contain' }}
                  />
                ) : (
                  <span className="brand-rail__initial">{b.name[0]}</span>
                )}
              </span>
              <span className="brand-rail__name">{b.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
