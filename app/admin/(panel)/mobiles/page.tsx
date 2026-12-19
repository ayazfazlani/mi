'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatPKR } from '@/lib/utils';

type MobileListItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  inStock: boolean;
  featured: boolean;
  brand: { name: string };
  images: { url: string }[];
};

export default function AdminMobilesPage() {
  const [mobiles, setMobiles] = useState<MobileListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchMobiles = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.set('search', search);
    const res = await fetch(`/api/mobiles?${params}`);
    const data = await res.json();
    setMobiles(data.mobiles || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(fetchMobiles, 300);
    return () => clearTimeout(timer);
  }, [fetchMobiles]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This is irreversible.`)) return;
    setDeleting(id);
    await fetch(`/api/mobiles/${id}`, { method: 'DELETE' });
    await fetchMobiles();
    setDeleting(null);
  };

  const pages = Math.ceil(total / limit);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Mobiles</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>
            {total} phone{total !== 1 ? 's' : ''} in database
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/admin/mobiles/import" className="btn btn-outline">
            Import from Excel
          </Link>
          <Link href="/admin/mobiles/new" className="btn btn-primary">
            + Add New Phone
          </Link>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name or brand..."
          className="form-input"
          style={{ maxWidth: 380 }}
          id="admin-search-mobiles"
        />
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Price</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td colSpan={4} style={{ padding: '16px' }}>
                    <div style={{ height: 20, background: 'var(--surface-2)', borderRadius: 4, animation: 'pulse 1.5s infinite' }} />
                  </td>
                </tr>
              ))
            ) : mobiles.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-2)' }}>
                  No phones found.{' '}
                  <Link href="/admin/mobiles/new" style={{ color: 'var(--primary)' }}>Add one now</Link>
                </td>
              </tr>
            ) : mobiles.map((m) => (
              <tr
                key={m.id}
                style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 44, height: 44, background: 'var(--surface-2)', borderRadius: 8, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {m.images?.[0] ? (
                        <Image src={m.images[0].url} alt={m.name} width={44} height={44} style={{ objectFit: 'contain' }} />
                      ) : (
                        <span style={{ fontSize: '1.4rem' }}>📱</span>
                      )}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{m.name}</p>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{m.brand?.name}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>{formatPKR(m.price)}</p>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600,
                      background: m.inStock ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                      color: m.inStock ? '#22C55E' : '#EF4444',
                    }}>
                      {m.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                    {m.featured && (
                      <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600, background: 'rgba(245,158,11,0.12)', color: '#F59E0B' }}>
                        Featured
                      </span>
                    )}
                  </div>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <Link href={`/mobile/${m.slug}`} target="_blank" className="btn btn-ghost btn-sm" title="View on site">
                      👁
                    </Link>
                    <Link href={`/admin/mobiles/${m.id}`} className="btn btn-outline btn-sm">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(m.id, m.name)}
                      disabled={deleting === m.id}
                      className="btn btn-sm"
                      style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}
                    >
                      {deleting === m.id ? '...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {page > 1 && (
            <button onClick={() => setPage(page - 1)} className="btn btn-outline btn-sm">← Prev</button>
          )}
          <span style={{ padding: '8px 16px', background: 'white', borderRadius: 'var(--r)', border: '1px solid var(--border)', fontSize: '0.875rem' }}>
            {page} / {pages}
          </span>
          {page < pages && (
            <button onClick={() => setPage(page + 1)} className="btn btn-outline btn-sm">Next →</button>
          )}
        </div>
      )}
    </div>
  );
}
