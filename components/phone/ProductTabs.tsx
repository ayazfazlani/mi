'use client';

import { useMemo, useState } from 'react';
type SpecValue = string | number | boolean | null | undefined;
type SpecSection = Record<string, SpecValue> | string;

interface Props {
  name: string;
  description?: string | null;
  fullSpecs?: Record<string, SpecSection> | null;
  reviews: {
    id: string;
    author: string;
    rating: number;
    title?: string | null;
    body: string;
    createdAt: string | Date;
  }[];
  avgRating: number | null;
  quickSpecs: { label: string; value: string }[];
}

const SECTION_ICONS: Record<string, string> = {
  overview: '📱',
  status: '📱',
  memory: '💾',
  storage: '💾',
  processor: '⚙️',
  performance: '⚙️',
  display: '🖥️',
  camera: '📷',
  battery: '🔋',
  power: '🔋',
  build: '🧩',
  connectivity: '📡',
  other: 'ℹ️',
  network: '📶',
};

function sectionIcon(title: string) {
  const lower = title.toLowerCase();
  const hit = Object.keys(SECTION_ICONS).find((k) => lower.includes(k));
  return hit ? SECTION_ICONS[hit] : '📋';
}

function normalizeSections(fullSpecs: Record<string, SpecSection> | null | undefined) {
  if (!fullSpecs || typeof fullSpecs !== 'object') return [];

  const entries = Object.entries(fullSpecs);
  const allPrimitive = entries.every(
    ([, v]) => v === null || typeof v !== 'object' || Array.isArray(v)
  );

  if (allPrimitive) {
    return [{ title: 'Other Details', rows: entries.map(([k, v]) => [k, String(v ?? '—')] as [string, string]) }];
  }

  return entries.map(([title, specs]) => {
    if (typeof specs === 'object' && specs && !Array.isArray(specs)) {
      return {
        title,
        rows: Object.entries(specs).map(([k, v]) => [k, String(v ?? '—')] as [string, string]),
      };
    }
    return { title, rows: [['Details', String(specs)]] as [string, string][] };
  });
}

export function ProductTabs({
  name,
  description,
  fullSpecs,
  reviews,
  avgRating,
  quickSpecs,
}: Props) {
  const [tab, setTab] = useState<'specs' | 'description' | 'reviews'>('specs');
  const sections = useMemo(() => normalizeSections(fullSpecs), [fullSpecs]);

  return (
    <div className="product-tabs">
      <div className="product-tabs__nav" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'specs'}
          className={tab === 'specs' ? 'active' : ''}
          onClick={() => setTab('specs')}
        >
          Specifications
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'description'}
          className={tab === 'description' ? 'active' : ''}
          onClick={() => setTab('description')}
        >
          Description
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'reviews'}
          className={tab === 'reviews' ? 'active' : ''}
          onClick={() => setTab('reviews')}
        >
          Reviews{reviews.length ? ` (${reviews.length})` : ''}
        </button>
      </div>

      {tab === 'specs' && (
        <div className="product-tabs__panel" role="tabpanel">
          <div className="product-tabs__toolbar">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{name} Specs</h2>
          </div>

          {quickSpecs.length > 0 && (
            <div className="spec-highlight-grid">
              {quickSpecs.map((s) => (
                <div key={s.label} className="spec-highlight">
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
          )}

          {sections.length === 0 ? (
            <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
              Detailed specifications will appear here once added in admin.
            </p>
          ) : (
            <div className="spec-sections">
              {sections.map((sec) => (
                <div key={sec.title} className="spec-section-card">
                  <h3>
                    <span aria-hidden>{sectionIcon(sec.title)}</span>
                    {sec.title}
                  </h3>
                  <table className="spec-table">
                    <tbody>
                      {sec.rows.map(([key, val]) => (
                        <tr key={key}>
                          <td>{key}</td>
                          <td>{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'description' && (
        <div className="product-tabs__panel" role="tabpanel">
          {description ? (
            <div className="product-description" style={{ lineHeight: 1.75, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
              {description}
            </div>
          ) : (
            <p style={{ color: 'var(--text-2)' }}>No description added for this phone yet.</p>
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="product-tabs__panel" role="tabpanel">
          {reviews.length === 0 ? (
            <p style={{ color: 'var(--text-2)' }}>No reviews yet for {name}.</p>
          ) : (
            <>
              {avgRating && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>
                    {avgRating.toFixed(1)}
                  </span>
                  <div>
                    <div style={{ fontSize: '1rem' }}>{'⭐'.repeat(Math.round(avgRating))}</div>
                    <p style={{ color: 'var(--text-2)', fontSize: '0.78rem' }}>{reviews.length} reviews</p>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {reviews.map((r) => (
                  <div key={r.id} className="card" style={{ padding: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 30, height: 30, background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.7rem' }}>
                          {r.author[0]}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.8rem' }}>{r.author}</p>
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>
                            {new Date(r.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.8rem' }}>{'⭐'.repeat(r.rating)}</span>
                    </div>
                    {r.title && <p style={{ fontWeight: 600, marginBottom: 3, fontSize: '0.8rem' }}>{r.title}</p>}
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.5 }}>{r.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
