'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { formatPKR } from '@/lib/utils';
import { useCompare } from '@/hooks/useCompare';

type Hit = {
  id: string;
  name: string;
  slug: string;
  price: number;
  brand: { name: string };
  images?: { url: string | null }[];
};

export function CompareTray() {
  const pathname = usePathname();
  const router = useRouter();
  const { items, count, remove, clear, add, idsQuery, hydrated } = useCompare();

  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const exclude = useMemo(() => new Set(items.map((i) => i.id)), [items]);
  const canCompare = count >= 2;
  const needsMore = count > 0 && count < 3;

  useEffect(() => {
    if (!needsMore) {
      setHits([]);
      setQ('');
      setOpen(false);
      return;
    }
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&limit=8`);
        const data = await res.json();
        if (cancelled) return;
        const mobiles: Hit[] = (data.mobiles || []).filter((m: Hit) => !exclude.has(m.id));
        setHits(mobiles);
        setActive(0);
        setOpen(true);
      } catch {
        if (!cancelled) setHits([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, needsMore, exclude]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  if (!hydrated || count === 0) return null;
  if (pathname.startsWith('/admin') || pathname.startsWith('/compare')) return null;

  const pick = (m: Hit) => {
    const image = m.images?.[0]?.url?.startsWith('data:') ? null : m.images?.[0]?.url || null;
    const before = count;
    add({
      id: m.id,
      name: m.name,
      slug: m.slug,
      price: m.price,
      brand: m.brand.name,
      image,
    });
    setQ('');
    setHits([]);
    setOpen(false);

    // After 2nd phone is added from the tray → go to compare
    if (before === 1) {
      const nextIds = [...items.map((i) => i.id), m.id].slice(0, 3).join(',');
      router.push(`/compare?ids=${nextIds}`);
    }
  };

  const compareHref = idsQuery ? `/compare?ids=${idsQuery}` : '/compare';

  return (
    <div className="compare-tray compare-tray--rich" role="region" aria-label="Compare phones" ref={wrapRef}>
      <div className="compare-tray__top">
        <strong className="compare-tray__title">
          {canCompare ? 'Ready to compare' : 'Add another phone'}
        </strong>
        <button type="button" className="compare-tray__clear" onClick={clear}>
          Clear
        </button>
      </div>

      <div className="compare-tray__list">
        {items.map((item) => (
          <div key={item.id} className="compare-tray__item">
            <button
              type="button"
              className="compare-tray__remove"
              onClick={() => remove(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              ✕
            </button>
            <span className="compare-tray__thumb">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" />
              ) : (
                <span>📱</span>
              )}
            </span>
            <span className="compare-tray__name">{item.name}</span>
          </div>
        ))}
      </div>

      {needsMore && (
        <div className="compare-tray__search">
          <div className="compare-tray__search-field">
            <span aria-hidden>🔍</span>
            <input
              ref={inputRef}
              type="search"
              value={q}
              placeholder={count === 1 ? 'Search 2nd phone to compare…' : 'Search another phone…'}
              onChange={(e) => {
                setQ(e.target.value);
                setOpen(true);
              }}
              onFocus={() => q.trim().length >= 2 && setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActive((i) => Math.min(i + 1, hits.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (e.key === 'Enter' && hits[active]) {
                  e.preventDefault();
                  pick(hits[active]);
                } else if (e.key === 'Escape') {
                  setOpen(false);
                }
              }}
            />
          </div>

          {open && q.trim().length >= 2 && (
            <div className="compare-tray__results" role="listbox">
              {loading && <p className="compare-tray__empty">Searching…</p>}
              {!loading && hits.length === 0 && (
                <p className="compare-tray__empty">No phones found for “{q.trim()}”</p>
              )}
              {!loading &&
                hits.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    className={`compare-tray__hit ${i === active ? 'is-active' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(m)}
                  >
                    <span className="compare-tray__hit-thumb">
                      {m.images?.[0]?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.images[0].url} alt="" />
                      ) : (
                        <span>📱</span>
                      )}
                    </span>
                    <span className="compare-tray__hit-meta">
                      <strong>{m.name}</strong>
                      <span>{m.brand.name}</span>
                    </span>
                    <span className="compare-tray__hit-price">{formatPKR(m.price)}</span>
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      <div className="compare-tray__footer">
        {!canCompare ? (
          <p className="compare-tray__hint">
            Select one more phone above, then we’ll open the comparison.
          </p>
        ) : (
          <Link href={compareHref} className="btn btn-primary compare-tray__cta">
            Compare now ({count})
          </Link>
        )}
      </div>
    </div>
  );
}
