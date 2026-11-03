'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPKR } from '@/lib/utils';
import styles from './Header.module.css';

type MobileHit = {
  id: string;
  name: string;
  slug: string;
  price: number;
  ram?: string | null;
  storage?: string | null;
  brand: { name: string; slug: string };
  images: { url: string | null }[];
};

type BrandHit = { id: string; name: string; slug: string; logo?: string | null };
type PostHit = { id: string; title: string; slug: string; excerpt?: string | null };

type Results = { mobiles: MobileHit[]; brands: BrandHit[]; posts: PostHit[] };

interface Props {
  variant?: 'desktop' | 'mobile';
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
}

export function SearchSuggest({ variant = 'desktop', onClose, autoFocus, className }: Props) {
  const router = useRouter();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results>({ mobiles: [], brands: [], posts: [] });
  const [activeIdx, setActiveIdx] = useState(-1);

  const total =
    results.mobiles.length + results.brands.length + results.posts.length;

  const flatLinks = [
    ...results.mobiles.map((m) => `/mobile/${m.slug}`),
    ...results.brands.map((b) => `/brand/${b.slug}`),
    ...results.posts.map((p) => `/blog/${p.slug}`),
  ];

  const fetchSuggest = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setResults({ mobiles: [], brands: [], posts: [] });
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}&limit=6`);
      const data = await res.json();
      setResults({
        mobiles: data.mobiles || [],
        brands: data.brands || [],
        posts: data.posts || [],
      });
      setActiveIdx(-1);
      setOpen(true);
    } catch {
      setResults({ mobiles: [], brands: [], posts: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchSuggest(q), 220);
    return () => clearTimeout(t);
  }, [q, fetchSuggest]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const goSearchPage = () => {
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    onClose?.();
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIdx((i) => Math.min(i + 1, flatLinks.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      if (activeIdx >= 0 && flatLinks[activeIdx]) {
        e.preventDefault();
        setOpen(false);
        onClose?.();
        router.push(flatLinks[activeIdx]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      if (variant === 'mobile') onClose?.();
    }
  };

  const showPanel = open && q.trim().length >= 2;
  let optionIndex = -1;

  return (
    <div
      ref={wrapRef}
      className={`${variant === 'desktop' ? styles.searchWrap : styles.mobileSearchWrap} ${className || ''}`}
    >
      <form
        action="/search"
        method="get"
        className={variant === 'mobile' ? styles.mobileSearchForm : undefined}
        onSubmit={(e) => {
          e.preventDefault();
          goSearchPage();
        }}
        role="search"
      >
        {variant === 'desktop' && (
          <svg className={styles.searchInputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
        )}
        <input
          name="q"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => q.trim().length >= 2 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={variant === 'desktop' ? 'Search products...' : 'Search phones, brands...'}
          className={variant === 'desktop' ? styles.searchInput : styles.mobileSearchInput}
          autoComplete="off"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
        />
        {variant === 'mobile' && (
          <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close search">
            ✕
          </button>
        )}
      </form>

      {showPanel && (
        <div className={styles.suggestPanel} id={listId} role="listbox">
          {loading && total === 0 && (
            <p className={styles.suggestEmpty}>Searching…</p>
          )}

          {!loading && total === 0 && (
            <p className={styles.suggestEmpty}>No matches for “{q.trim()}”</p>
          )}

          {results.mobiles.length > 0 && (
            <div className={styles.suggestSection}>
              <p className={styles.suggestLabel}>Phones</p>
              {results.mobiles.map((m) => {
                optionIndex += 1;
                const idx = optionIndex;
                const img = m.images?.[0]?.url;
                return (
                  <Link
                    key={m.id}
                    href={`/mobile/${m.slug}`}
                    className={`${styles.suggestItem} ${activeIdx === idx ? styles.suggestActive : ''}`}
                    role="option"
                    aria-selected={activeIdx === idx}
                    onClick={() => { setOpen(false); onClose?.(); }}
                  >
                    <span className={styles.suggestThumb}>
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="" />
                      ) : (
                        <span>📱</span>
                      )}
                    </span>
                    <span className={styles.suggestMeta}>
                      <span className={styles.suggestTitle}>{m.name}</span>
                      <span className={styles.suggestSub}>
                        {m.brand.name}
                        {(m.ram || m.storage) ? ` · ${[m.ram, m.storage].filter(Boolean).join('/')}` : ''}
                      </span>
                    </span>
                    <span className={styles.suggestPrice}>{formatPKR(m.price)}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {results.brands.length > 0 && (
            <div className={styles.suggestSection}>
              <p className={styles.suggestLabel}>Brands</p>
              {results.brands.map((b) => {
                optionIndex += 1;
                const idx = optionIndex;
                return (
                  <Link
                    key={b.id}
                    href={`/brand/${b.slug}`}
                    className={`${styles.suggestItem} ${activeIdx === idx ? styles.suggestActive : ''}`}
                    role="option"
                    aria-selected={activeIdx === idx}
                    onClick={() => { setOpen(false); onClose?.(); }}
                  >
                    <span className={styles.suggestThumb}>
                      {b.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.logo} alt="" />
                      ) : (
                        <span className={styles.suggestInitial}>{b.name[0]}</span>
                      )}
                    </span>
                    <span className={styles.suggestMeta}>
                      <span className={styles.suggestTitle}>{b.name}</span>
                      <span className={styles.suggestSub}>View all phones</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {results.posts.length > 0 && (
            <div className={styles.suggestSection}>
              <p className={styles.suggestLabel}>Articles</p>
              {results.posts.map((p) => {
                optionIndex += 1;
                const idx = optionIndex;
                return (
                  <Link
                    key={p.id}
                    href={`/blog/${p.slug}`}
                    className={`${styles.suggestItem} ${activeIdx === idx ? styles.suggestActive : ''}`}
                    role="option"
                    aria-selected={activeIdx === idx}
                    onClick={() => { setOpen(false); onClose?.(); }}
                  >
                    <span className={styles.suggestThumb}><span>📝</span></span>
                    <span className={styles.suggestMeta}>
                      <span className={styles.suggestTitle}>{p.title}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <button type="button" className={styles.suggestAll} onClick={goSearchPage}>
            Search all results for “{q.trim()}” →
          </button>
        </div>
      )}
    </div>
  );
}
