'use client';
import { useState, useEffect } from 'react';
import { generateSlug } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  type: string;
  minPrice?: number;
  maxPrice?: number;
  description?: string;
  icon?: string;
  sortOrder: number;
  _count?: { mobiles: number };
}

const emptyForm = {
  name: '', slug: '', type: 'PRICE_RANGE', minPrice: '', maxPrice: '',
  description: '', icon: '', metaTitle: '', metaDesc: '', sortOrder: 0,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetch_ = async () => {
    setLoading(true);
    const res = await fetch('/api/categories');
    setCategories(await res.json());
    setLoading(false);
  };
  useEffect(() => { fetch_(); }, []);

  const set = <K extends keyof typeof emptyForm>(
    k: K,
    v: (typeof emptyForm)[K]
  ) => setForm((p) => ({ ...p, [k]: v }));

  const handleEdit = (c: Category) => {
    setEditing(c.id);
    setForm({
      name: c.name, slug: c.slug, type: c.type, minPrice: String(c.minPrice || ''), maxPrice: String(c.maxPrice || ''),
      description: c.description || '', icon: c.icon || '', metaTitle: '', metaDesc: '', sortOrder: c.sortOrder,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    fetch_();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/categories/${editing}` : '/api/categories';
    const method = editing ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setSaving(false);
    setEditing(null);
    setForm(emptyForm);
    setShowForm(false);
    fetch_();
  };

  const inputStyle = { background: 'var(--surface-2)', border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '10px 14px', fontSize: '0.9rem', width: '100%', color: 'inherit' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Categories</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Price ranges, types, and feature filters</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}>
          + Add Category
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700 }}>{editing ? 'Edit Category' : 'Add Category'}</h2>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-2)' }}>✕</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Name *</label>
                <input required value={form.name} onChange={(e) => { set('name', e.target.value); if (!editing) set('slug', generateSlug(e.target.value)); }} style={inputStyle} id="cat-name" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Slug *</label>
                <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} style={inputStyle} id="cat-slug" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Type</label>
                <select value={form.type} onChange={(e) => set('type', e.target.value)} style={inputStyle} id="cat-type">
                  <option value="PRICE_RANGE">Price Range</option>
                  <option value="TYPE">Device Type</option>
                  <option value="FEATURE">Feature</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Icon (emoji)</label>
                <input value={form.icon} onChange={(e) => set('icon', e.target.value)} style={inputStyle} placeholder="💚" id="cat-icon" />
              </div>
              {form.type === 'PRICE_RANGE' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Min Price (PKR)</label>
                    <input type="number" value={form.minPrice} onChange={(e) => set('minPrice', e.target.value)} style={inputStyle} placeholder="10000" id="cat-min-price" />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Max Price (PKR)</label>
                    <input type="number" value={form.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} style={inputStyle} placeholder="20000" id="cat-max-price" />
                  </div>
                </>
              )}
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', parseInt(e.target.value))} style={inputStyle} id="cat-sort" />
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Description</label>
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} id="cat-desc" />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving} id="cat-save-btn">
                {saving ? 'Saving...' : editing ? 'Update Category' : 'Add Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ overflowX: 'auto', background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Category</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Type</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Price Range</th>
              <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={4} style={{ padding: 16 }}><div style={{ height: 20, background: 'var(--surface-2)', borderRadius: 4 }} /></td></tr>
              ))
            ) : categories.map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {c.icon && <span style={{ fontSize: '1.2rem' }}>{c.icon}</span>}
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>/{c.slug}</p>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 600, background: 'rgba(0,119,255,0.1)', color: 'var(--primary)' }}>
                    {c.type.replace('_', ' ')}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-2)' }}>
                  {c.minPrice && c.maxPrice
                    ? `PKR ${c.minPrice.toLocaleString()} – ${c.maxPrice.toLocaleString()}`
                    : '—'}
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button onClick={() => handleEdit(c)} className="btn btn-outline btn-sm">Edit</button>
                    <button onClick={() => handleDelete(c.id, c.name)} className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
