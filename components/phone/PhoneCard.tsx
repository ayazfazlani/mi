import Link from 'next/link';
import Image from 'next/image';
import { formatPKR } from '@/lib/utils';

interface Props {
  id: string;
  name: string;
  slug: string;
  price: number;
  oldPrice?: number | null;
  images: { url: string; alt?: string | null; isPrimary?: boolean }[];
  brand: { name: string; slug: string };
  ram?: string | null;
  storage?: string | null;
  mainCamera?: string | null;
  battery?: string | null;
  inStock: boolean;
  isNew?: boolean;
  featured?: boolean;
  priceDrop?: number | null;
}

export function PhoneCard({
  name, slug, price, oldPrice, images, brand, inStock, isNew, priceDrop,
}: Props) {
  const primary = images.find((i) => i.isPrimary) || images[0];

  return (
    <Link href={`/mobile/${slug}`} className="phone-card">
      <div className="phone-card__image">
        {primary ? (
          <Image
            src={primary.url}
            alt={primary.alt || name}
            fill
            sizes="(max-width: 480px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
            style={{ objectFit: 'contain', padding: '6px' }}
            loading="lazy"
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-3)', fontSize: '2.5rem' }}>
            📱
          </div>
        )}
        {isNew && !oldPrice && <span className="phone-card__badge">New</span>}
        {priceDrop && priceDrop > 0 && (
          <span className="price-drop-badge" style={{ position: 'absolute', bottom: 6, left: 6, zIndex: 2 }}>
            ↓ Price Drop
          </span>
        )}
        {!inStock && (
          <span className="phone-card__badge" style={{ background: 'var(--danger)' }}>Out</span>
        )}
      </div>
      <div className="phone-card__body">
        <p className="phone-card__brand">{brand.name}</p>
        <h3 className="phone-card__name">{name}</h3>
        <span className="phone-card__price">{formatPKR(price)}</span>
      </div>
    </Link>
  );
}
