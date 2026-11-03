'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { formatPKR } from '@/lib/utils';

export type SearchableMobile = {
  id: string;
  name: string;
  slug?: string;
  price?: number;
  brand: { name: string };
  image?: string | null;
};

interface Props {
  mobiles: SearchableMobile[];
  excludeIds: string[];
  onSelect: (id: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export function CompareSearch({
  mobiles,
  excludeIds,
  onSelect,
  placeholder = 'Search phone to compare…',
  autoFocus,
}: Props) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listboxId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const available = mobiles.filter((m) => !excludeIds.includes(m.id));
    if (!term) return available.slice(0, 8);
    return available
      .filter(
        (m) =>
          m.name.toLowerCase().includes(term) ||
          m.brand.name.toLowerCase().includes(term)
      )
      .slice(0, 10);
  }, [q, mobiles, excludeIds]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    setActive(0);
  }, [q]);

  const pick = (id: string) => {
    onSelect(id);
    setQ('');
    setOpen(false);
  };

  return (
    <div className="compare-search" ref={wrapRef}>
      <div className="compare-search__field">
        <span className="compare-search__icon" aria-hidden>🔍</span>
        <input
          ref={inputRef}
          type="search"
          value={q}
          autoFocus={autoFocus}
          placeholder={placeholder}
          className="compare-search__input"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, 0));
            } else if (e.key === 'Enter' && results[active]) {
              e.preventDefault();
              pick(results[active].id);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          role="combobox"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-autocomplete="list"
        />
        {q && (
          <button
            type="button"
            className="compare-search__clear"
            onClick={() => {
              setQ('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div id={listboxId} className="compare-search__panel" role="listbox">
          {results.length === 0 ? (
            <p className="compare-search__empty">
              {q.trim() ? `No phones match “${q.trim()}”` : 'No more phones available'}
            </p>
          ) : (
            results.map((m, i) => (
              <button
                key={m.id}
                type="button"
                role="option"
                aria-selected={i === active}
                className={`compare-search__item ${i === active ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(m.id)}
              >
                <span className="compare-search__thumb">
                  {m.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.image} alt="" />
                  ) : (
                    <span>📱</span>
                  )}
                </span>
                <span className="compare-search__meta">
                  <strong>{m.name}</strong>
                  <span>{m.brand.name}</span>
                </span>
                {typeof m.price === 'number' && m.price > 0 && (
                  <span className="compare-search__price">{formatPKR(m.price)}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
