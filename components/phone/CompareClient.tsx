'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { formatPKR } from '@/lib/utils';
import { useCompare } from '@/hooks/useCompare';
import { CompareSearch, SearchableMobile } from './CompareSearch';

interface Phone {
  id: string;
  name: string;
  slug?: string;
  price: number;
  ram?: string | null;
  storage?: string | null;
  mainCamera?: string | null;
  selfieCamera?: string | null;
  display?: string | null;
  refreshRate?: string | null;
  battery?: string | null;
  charging?: string | null;
  chipset?: string | null;
  os?: string | null;
  gaming?: string | null;
  brand: { name: string; slug: string };
  images: { url: string }[];
  fullSpecs?: Record<string, unknown> | null;
}

type ComparableField =
  | 'price'
  | 'ram'
  | 'storage'
  | 'mainCamera'
  | 'selfieCamera'
  | 'display'
  | 'refreshRate'
  | 'battery'
  | 'charging'
  | 'chipset'
  | 'gaming'
  | 'os';

const SPEC_ROWS: {
  key: ComparableField;
  label: string;
  format?: (value: number | string) => string;
}[] = [
  { key: 'price', label: 'Price', format: (value) => formatPKR(Number(value)) },
  { key: 'ram', label: 'RAM' },
  { key: 'storage', label: 'Storage' },
  { key: 'mainCamera', label: 'Main Camera' },
  { key: 'selfieCamera', label: 'Selfie Camera' },
  { key: 'display', label: 'Display' },
  { key: 'refreshRate', label: 'Refresh / FPS' },
  { key: 'battery', label: 'Battery' },
  { key: 'charging', label: 'Charging' },
  { key: 'chipset', label: 'Chipset' },
  { key: 'gaming', label: 'Gaming' },
  { key: 'os', label: 'OS' },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function collectExtraRows(phones: Phone[]) {
  const keys = new Map<string, string>();
  phones.forEach((p) => {
    const specs = p.fullSpecs;
    if (!specs) return;
    Object.entries(specs).forEach(([section, value]) => {
      if (isRecord(value)) {
        Object.entries(value).forEach(([k]) => {
          keys.set(`${section}:::${k}`, `${section} · ${k}`);
        });
      } else {
        keys.set(`other:::${section}`, section);
      }
    });
  });
  return Array.from(keys.entries());
}

function shortName(name: string) {
  return name.length > 28 ? `${name.slice(0, 26)}…` : name;
}

export function CompareClient({
  comparePhones,
  allMobiles,
}: {
  comparePhones: Phone[];
  allMobiles: SearchableMobile[];
}) {
  const router = useRouter();
  const { items, remove, clear, hydrated, add, syncMany } = useCompare();
  const [selected, setSelected] = useState(comparePhones.map((p) => p.id));

  useEffect(() => {
    if (!hydrated) return;
    if (comparePhones.length === 0 && items.length > 0) {
      router.replace(`/compare?ids=${items.map((i) => i.id).join(',')}`);
    }
  }, [hydrated, comparePhones.length, items, router]);

  useEffect(() => {
    setSelected(comparePhones.map((p) => p.id));
    if (comparePhones.length) {
      syncMany(
        comparePhones.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug || '',
          price: p.price,
          brand: p.brand.name,
          image: p.images[0]?.url?.startsWith('data:') ? null : p.images[0]?.url || null,
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparePhones]);

  const addPhone = (id: string) => {
    if (selected.includes(id) || selected.length >= 3) return;
    const meta = allMobiles.find((m) => m.id === id);
    if (meta) {
      add({
        id,
        name: meta.name,
        slug: meta.slug || '',
        price: meta.price || 0,
        brand: meta.brand.name,
        image: meta.image || null,
      });
    }
    const next = [...selected, id];
    setSelected(next);
    router.push(`/compare?ids=${next.join(',')}`);
  };

  const removePhone = (id: string) => {
    remove(id);
    const next = selected.filter((s) => s !== id);
    setSelected(next);
    if (next.length) router.push(`/compare?ids=${next.join(',')}`);
    else router.push('/compare');
  };

  const extraRows = collectExtraRows(comparePhones);
  const needsMore = comparePhones.length < 3;

  return (
    <div className="compare-page">
      <div className="container compare-page__inner">
        <nav className="breadcrumb">
          <Link href="/">Home</Link>
          <span className="breadcrumb__sep">›</span>
          <span>Compare Phones</span>
        </nav>

        <div className="compare-page__head">
          <div>
            <h1>Compare Phones</h1>
            <p>Search and add up to 3 phones. Specs update side by side.</p>
          </div>
          {comparePhones.length > 0 && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                clear();
                router.push('/compare');
              }}
            >
              Clear all
            </button>
          )}
        </div>

        {/* Search — always visible until 3 phones */}
        {needsMore && (
          <div className="compare-page__search-block">
            <h2>
              {comparePhones.length === 0
                ? 'Search phones to compare'
                : comparePhones.length === 1
                  ? 'Search second phone'
                  : 'Search third phone (optional)'}
            </h2>
            <CompareSearch
              mobiles={allMobiles}
              excludeIds={selected}
              onSelect={addPhone}
              autoFocus={comparePhones.length === 1}
              placeholder={
                comparePhones.length === 0
                  ? 'Type phone or brand name…'
                  : 'Search another phone…'
              }
            />
          </div>
        )}

        {/* Selected phones — horizontal on mobile, grid on desktop */}
        <div className="compare-slots">
          {comparePhones.map((p, idx) => (
            <article key={p.id} className="compare-slot">
              <span className="compare-slot__badge">#{idx + 1}</span>
              <button
                type="button"
                className="compare-slot__remove"
                onClick={() => removePhone(p.id)}
                aria-label={`Remove ${p.name}`}
              >
                ✕
              </button>
              <div className="compare-slot__img">
                {p.images[0] ? (
                  <Image
                    src={p.images[0].url}
                    alt={p.name}
                    width={140}
                    height={160}
                    style={{ objectFit: 'contain' }}
                  />
                ) : (
                  <span className="compare-slot__emoji">📱</span>
                )}
              </div>
              <p className="compare-slot__brand">{p.brand.name}</p>
              <Link href={`/mobile/${p.slug || ''}`} className="compare-slot__name">
                {p.name}
              </Link>
              <p className="compare-slot__price">{formatPKR(p.price)}</p>
            </article>
          ))}

          {needsMore && (
            <div className="compare-slot compare-slot--empty">
              <div className="compare-slot__plus">+</div>
              <p>Add phone</p>
              <span>Use search above</span>
            </div>
          )}
        </div>

        {/* Desktop / wide table */}
        {comparePhones.length >= 2 && (
          <>
            <div className="compare-table-wrap hide-mobile-compare">
              <table className="compare-table compare-table--roomy">
                <thead>
                  <tr>
                    <th>Specification</th>
                    {comparePhones.map((p) => (
                      <th key={p.id}>
                        <span className="compare-table__brand">{p.brand.name}</span>
                        <span className="compare-table__phone">{shortName(p.name)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SPEC_ROWS.map((row) => (
                    <tr key={row.key}>
                      <td>{row.label}</td>
                      {comparePhones.map((p) => {
                        const val = p[row.key];
                        return (
                          <td key={p.id} className={val ? '' : 'is-empty'}>
                            {val ? (row.format ? row.format(val) : val) : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {extraRows.length > 0 && (
                    <tr className="compare-table__section">
                      <td colSpan={comparePhones.length + 1}>Extra details</td>
                    </tr>
                  )}
                  {extraRows.map(([key, label]) => {
                    const [section, field] = key.split(':::');
                    return (
                      <tr key={key}>
                        <td>{label}</td>
                        {comparePhones.map((p) => {
                          const sectionValue = p.fullSpecs?.[section];
                          const val =
                            section === 'other'
                              ? p.fullSpecs?.[field] ?? '—'
                              : isRecord(sectionValue)
                                ? sectionValue[field] ?? '—'
                                : '—';
                          return (
                            <td key={p.id} className={val === '—' ? 'is-empty' : ''}>
                              {String(val)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards — easier to read than tiny columns */}
            <div className="compare-mobile-cards show-mobile-compare">
              {SPEC_ROWS.map((row) => (
                <div key={row.key} className="compare-mobile-row">
                  <h3>{row.label}</h3>
                  <div
                    className="compare-mobile-values"
                    style={{ gridTemplateColumns: `repeat(${comparePhones.length}, minmax(0, 1fr))` }}
                  >
                    {comparePhones.map((p) => {
                      const val = p[row.key];
                      return (
                        <div key={p.id} className="compare-mobile-value">
                          <span className="compare-mobile-label">{p.brand.name}</span>
                          <strong>{val ? (row.format ? row.format(val) : val) : '—'}</strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {extraRows.length > 0 && (
                <h2 className="compare-mobile-extra-title">Extra details</h2>
              )}
              {extraRows.map(([key, label]) => {
                const [section, field] = key.split(':::');
                return (
                  <div key={key} className="compare-mobile-row">
                    <h3>{label}</h3>
                    <div
                      className="compare-mobile-values"
                      style={{ gridTemplateColumns: `repeat(${comparePhones.length}, minmax(0, 1fr))` }}
                    >
                      {comparePhones.map((p) => {
                        const sectionValue = p.fullSpecs?.[section];
                        const val =
                          section === 'other'
                            ? p.fullSpecs?.[field] ?? '—'
                            : isRecord(sectionValue)
                              ? sectionValue[field] ?? '—'
                              : '—';
                        return (
                          <div key={p.id} className="compare-mobile-value">
                            <span className="compare-mobile-label">{p.brand.name}</span>
                            <strong>{String(val)}</strong>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {comparePhones.length === 1 && (
          <p className="compare-page__hint">
            Search and add a second phone above to see the full comparison.
          </p>
        )}

        {comparePhones.length === 0 && (
          <div className="compare-page__empty">
            <div className="compare-page__empty-icon">📊</div>
            <h2>Start comparing</h2>
            <p>Search for a phone above, or browse the shop and tap Add to Compare.</p>
            <Link href="/shop" className="btn btn-primary">
              Browse Phones
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
