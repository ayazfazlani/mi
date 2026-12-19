'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { generateSlug } from '@/lib/utils';
import CloudinaryImageField from '@/components/admin/CloudinaryImageField';

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  published: boolean;
  publishedAt?: string;
  tags: string[];
}

const emptyForm = {
  title: '', slug: '', excerpt: '', content: '', coverImage: '',
  tags: '', metaTitle: '', metaDesc: '', published: false,
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchPosts = async () => {
    setLoading(true);
    const res = await fetch('/api/blog?all=true');
    const data = await res.json();
    setPosts(Array.isArray(data) ? data : data.posts || []);
    setLoading(false);
  };
  useEffect(() => { fetchPosts(); }, []);

  const set = <K extends keyof typeof emptyForm>(
    k: K,
    v: (typeof emptyForm)[K]
  ) => setForm((p) => ({ ...p, [k]: v }));

  const handleEdit = (post: Post) => {
    setEditing(post.id);
    setForm({
      title: post.title, slug: post.slug, excerpt: post.excerpt || '',
      content: '', coverImage: post.coverImage || '',
      tags: post.tags?.join(', ') || '', metaTitle: '', metaDesc: '', published: post.published,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    await fetch(`/api/blog/${id}`, { method: 'DELETE' });
    fetchPosts();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    };
    const url = editing ? `/api/blog/${editing}` : '/api/blog';
    const method = editing ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setSaving(false);
    setEditing(null);
    setForm(emptyForm);
    setShowForm(false);
    fetchPosts();
  };

  const inputStyle = { background: 'var(--surface-2)', border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '10px 14px', fontSize: '0.9rem', width: '100%', color: 'inherit' };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Blog</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>{posts.length} posts</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}>
          + New Post
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700 }}>{editing ? 'Edit Post' : 'New Blog Post'}</h2>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-2)' }}>✕</button>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Title *</label>
                <input required value={form.title} onChange={(e) => { set('title', e.target.value); if (!editing) set('slug', generateSlug(e.target.value)); }} style={inputStyle} id="blog-title" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Slug *</label>
                  <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} style={inputStyle} id="blog-slug" />
                </div>
                <CloudinaryImageField
                  id="blog-cover"
                  label="Cover Image URL"
                  value={form.coverImage}
                  onChange={(value) => set('coverImage', value)}
                  folder="blog"
                  inputStyle={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Excerpt (shown in listings)</label>
                <textarea value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} id="blog-excerpt" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Content (HTML) *</label>
                <textarea required value={form.content} onChange={(e) => set('content', e.target.value)} style={{ ...inputStyle, minHeight: 200, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }} placeholder="<p>Your blog content here...</p>" id="blog-content" />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginTop: 4 }}>💡 You can use HTML. Full rich-text editor coming soon.</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Tags (comma separated)</label>
                  <input value={form.tags} onChange={(e) => set('tags', e.target.value)} style={inputStyle} placeholder="Samsung, Review, 5G" id="blog-tags" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>Meta Title</label>
                  <input value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} style={inputStyle} id="blog-meta-title" />
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
                <input type="checkbox" checked={form.published} onChange={(e) => set('published', e.target.checked)} id="blog-published" />
                Publish immediately (makes post public)
              </label>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} id="blog-save-btn">
                  {saving ? 'Saving...' : editing ? 'Update Post' : 'Create Post'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Posts table */}
      <div style={{ overflowX: 'auto', background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Post</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Date</th>
              <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-2)', textTransform: 'uppercase' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}><td colSpan={4} style={{ padding: 16 }}><div style={{ height: 20, background: 'var(--surface-2)', borderRadius: 4 }} /></td></tr>
              ))
            ) : posts.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-2)' }}>
                No posts yet. <button onClick={() => setShowForm(true)} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Create one</button>
              </td></tr>
            ) : posts.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {p.coverImage ? (
                      <Image src={p.coverImage} alt={p.title} width={44} height={44} style={{ objectFit: 'cover', borderRadius: 6 }} />
                    ) : (
                      <div style={{ width: 44, height: 44, background: 'var(--grad-primary)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📝</div>
                    )}
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.title}</p>
                      {p.tags?.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, marginTop: 2, flexWrap: 'wrap' }}>
                          {p.tags.slice(0, 3).map((t) => (
                            <span key={t} style={{ fontSize: '0.65rem', padding: '1px 6px', background: 'rgba(0,119,255,0.1)', color: 'var(--primary)', borderRadius: 10 }}>{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, background: p.published ? 'rgba(34,197,94,0.12)' : 'rgba(156,163,175,0.2)', color: p.published ? '#22C55E' : '#9CA3AF' }}>
                    {p.published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: 'var(--text-2)' }}>
                  {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-PK') : '—'}
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    {p.published && <a href={`/blog/${p.slug}`} target="_blank" className="btn btn-ghost btn-sm">👁</a>}
                    <button onClick={() => handleEdit(p)} className="btn btn-outline btn-sm">Edit</button>
                    <button onClick={() => handleDelete(p.id, p.title)} className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>Delete</button>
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
