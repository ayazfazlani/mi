'use client';
import { useState } from 'react';
import Image from 'next/image';

interface MobileImage { url: string; alt?: string | null; isPrimary: boolean; publicId?: string | null; }
interface Props { images: MobileImage[]; name: string; }

export function PhoneGallery({ images, name }: Props) {
  const primary = images.find(i => i.isPrimary) || images[0];
  const [active, setActive] = useState(primary?.url || '');

  if (!images.length) {
    return (
      <div className="gallery-main" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>
        📱
      </div>
    );
  }

  return (
    <div>
      <div className="gallery-main">
        <Image src={active} alt={name} fill style={{ objectFit: 'contain' }} sizes="(max-width: 768px) 100vw, 50vw" priority />
        {/* Prev / Next */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => {
                const idx = images.findIndex(i => i.url === active);
                setActive(images[(idx - 1 + images.length) % images.length].url);
              }}
              style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow)', zIndex: 2, border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>
              ‹
            </button>
            <button
              onClick={() => {
                const idx = images.findIndex(i => i.url === active);
                setActive(images[(idx + 1) % images.length].url);
              }}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', width: 32, height: 32, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow)', zIndex: 2, border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}>
              ›
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((img, i) => (
            <button
              key={i}
              className={`gallery-thumb ${active === img.url ? 'active' : ''}`}
              onClick={() => setActive(img.url)}
              aria-label={`View image ${i + 1}`}
              style={{ padding: 0 }}
            >
              <Image src={img.url} alt={img.alt || `${name} ${i + 1}`} width={68} height={68} style={{ objectFit: 'contain', padding: 4 }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
