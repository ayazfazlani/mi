'use client';
import { useState, useEffect } from 'react';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { generateSlug, normalizeImageUrl } from '@/lib/utils';

interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  metaTitle?: string;
  metaDesc?: string;
  featured: boolean;
  sortOrder: number;
  _count?: { mobiles: number };
}

const emptyForm = {
  name: '', slug: '', logo: '', description: '', metaTitle: '', metaDesc: '',
  featured: false, sortOrder: 0,
};

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    const res = await fetch('/api/brands');
    setBrands(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchBrands(); }, []);

  const set = <K extends keyof typeof emptyForm>(
    field: K,
    value: (typeof emptyForm)[K]
  ) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleEdit = (brand: Brand) => {
    setEditing(brand.id);
    setForm({
      name: brand.name, slug: brand.slug, logo: brand.logo || '', description: brand.description || '',
      metaTitle: brand.metaTitle || '', metaDesc: brand.metaDesc || '',
      featured: brand.featured, sortOrder: brand.sortOrder,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete brand "${name}"? All phones in this brand will be affected.`)) return;
    await fetch(`/api/brands/${id}`, { method: 'DELETE' });
    fetchBrands();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/brands/${editing}` : '/api/brands';
    const method = editing ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setSaving(false);
    setEditing(null);
    setForm(emptyForm);
    setShowForm(false);
    fetchBrands();
  };

  const inputStyle = { background: 'var(--surface-2)', border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '10px 14px', fontSize: '0.9rem', width: '100%', color: 'inherit' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Brands</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>{brands.length} brands</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}
        >
          + Add Brand
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700 }}>{editing ? 'Edit Brand' : 'Add New Brand'}</h2>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-2)' }}>✕</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Brand Name *</label>
                <input required value={form.name} onChange={(e) => { set('name', e.target.value); if (!editing) set('slug', generateSlug(e.target.value)); }} style={inputStyle} id="brand-name" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Slug *</label>
                <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} style={inputStyle} id="brand-slug" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Logo URL</label>
                <input
                  value={form.logo}
                  onChange={(e) => set('logo', e.target.value)}
                  onBlur={(e) => set('logo', normalizeImageUrl(e.target.value))}
                  style={inputStyle}
                  placeholder="Direct image URL (not a Google search link)"
                  id="brand-logo"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', parseInt(e.target.value))} style={inputStyle} id="brand-sort" />
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Description</label>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} id="brand-desc" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Meta Title</label>
                <input value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} style={inputStyle} id="brand-meta-title" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Meta Description</label>
                <input value={form.metaDesc} onChange={(e) => set('metaDesc', e.target.value)} style={inputStyle} id="brand-meta-desc" />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', marginBottom: 20 }}>
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} id="brand-featured" />
              Show in featured brands bar
            </label>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving} id="brand-save-btn">
                {saving ? 'Saving...' : editing ? 'Update Brand' : 'Add Brand'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Brands grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ height: 120, background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', animation: 'pulse 1.5s infinite' }} />
            ))
          : brands.map((b) => (
              <div key={b.id} style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, position: 'relative' }}>
                {b.featured && (
                  <span style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(245,158,11,0.12)', color: '#F59E0B', fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: 10 }}>
                    Featured
                  </span>
                )}
                {b.logo ? (
                  <RemoteImage src={b.logo} alt={b.name} width={64} height={64} style={{ objectFit: 'contain' }} />
                ) : (
                  <div style={{ width: 64, height: 64, borderRadius: 12, background: 'var(--grad-primary)', color: 'white', fontWeight: 900, fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {b.name[0]}
                  </div>
                )}
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontWeight: 700, marginBottom: 2 }}>{b.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>{b._count?.mobiles || 0} phones</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEdit(b)} className="btn btn-outline btn-sm">Edit</button>
                  <button onClick={() => handleDelete(b.id, b.name)} className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>Del</button>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
