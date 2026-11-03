'use client';
import { Suspense, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { useSearchParams } from 'next/navigation';
import { formatPKR } from '@/lib/utils';

type SearchResults = {
  mobiles: {
    id: string;
    name: string;
    slug: string;
    price: number;
    brand: { name: string; slug: string };
    images: { url: string | null }[];
  }[];
  brands: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
  }[];
  posts: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
  }[];
};

function SearchPageContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<SearchResults>({
    mobiles: [],
    brands: [],
    posts: [],
  });
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults({ mobiles: [], brands: [], posts: [] });
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
    // Update URL without reload
    window.history.replaceState(null, '', `?q=${encodeURIComponent(q)}`);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  useEffect(() => {
    if (initialQ) search(initialQ);
  }, []); // eslint-disable-line

  const totalResults = results.mobiles.length + results.brands.length + results.posts.length;

  return (
    <div className="container" style={{ padding: '40px 16px' }}>
      {/* Search input */}
      <div style={{ maxWidth: 600, margin: '0 auto 40px' }}>
        <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 900, marginBottom: 20, textAlign: 'center' }}>
          Search Phones & More
        </h1>
        <div style={{ position: 'relative' }}>
          <span
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: '1.1rem',
              color: 'var(--text-2)',
            }}
          >
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mobiles, brands..."
            autoFocus
            className="form-input"
            style={{ paddingLeft: 42, fontSize: '1rem', height: 52 }}
            id="search-input"
          />
        </div>
        {query.length >= 2 && (
          <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginTop: 8, textAlign: 'center' }}>
            {loading ? 'Searching...' : `${totalResults} result${totalResults !== 1 ? 's' : ''} for "${query}"`}
          </p>
        )}
      </div>

      {/* Results */}
      {!loading && query.length >= 2 && totalResults === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-2)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</div>
          <h2 style={{ fontWeight: 700, marginBottom: 8 }}>No results found</h2>
          <p>Try searching for a phone name, brand, or chipset</p>
          <Link href="/shop" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-block' }}>
            Browse All Phones
          </Link>
        </div>
      )}

      {/* Mobiles */}
      {results.mobiles.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            📱 Phones ({results.mobiles.length})
          </h2>
          <div className="phones-grid">
            {results.mobiles.map((m) => (
              <Link key={m.id} href={`/mobile/${m.slug}`} style={{ textDecoration: 'none' }}>
                <div className="phone-card card">
                  <div className="phone-card__img-wrap">
                    {m.images?.[0]?.url ? (
                      <Image
                        src={m.images[0].url}
                        alt={m.name}
                        width={160}
                        height={160}
                        style={{ objectFit: 'contain' }}
                      />
                    ) : (
                      <div style={{ width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>📱</div>
                    )}
                  </div>
                  <div className="phone-card__body">
                    <p className="phone-card__brand">{m.brand.name}</p>
                    <h3 className="phone-card__name">{m.name}</h3>
                    <p className="phone-card__price">{formatPKR(m.price)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Brands */}
      {results.brands.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            🏷️ Brands ({results.brands.length})
          </h2>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {results.brands.map((b) => (
              <Link key={b.id} href={`/brand/${b.slug}`} className="brand-pill">
                {b.logo ? (
                  <RemoteImage src={b.logo} alt={b.name} width={32} height={32} style={{ objectFit: 'contain' }} />
                ) : (
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      background: 'var(--grad-primary)',
                      color: 'white',
                      fontWeight: 700,
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {b.name[0]}
                  </span>
                )}
                <span>{b.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Blog posts */}
      {results.posts.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            📝 Articles ({results.posts.length})
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {results.posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: 20 }}>
                  <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 8 }}>{p.title}</h3>
                  {p.excerpt && (
                    <p style={{ color: 'var(--text-2)', fontSize: '0.82rem', lineHeight: 1.6 }}>
                      {p.excerpt.slice(0, 120)}...
                    </p>
                  )}
                  <span style={{ color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 600, display: 'block', marginTop: 8 }}>
                    Read article →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Default state */}
      {query.length < 2 && (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-2)' }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔍</div>
          <p style={{ fontSize: '1.1rem' }}>Start typing to search phones, brands, and articles</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
            {['Samsung', 'iPhone', 'Vivo', 'Realme', '5G'].map((s) => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="btn btn-outline btn-sm"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '40px 16px' }}>Loading search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}
