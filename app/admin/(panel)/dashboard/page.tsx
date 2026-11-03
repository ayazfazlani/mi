import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function AdminDashboard() {
  const [totalMobiles, totalBrands, totalPosts, outOfStock, recentMobiles] = await Promise.all([
    prisma.mobile.count(),
    prisma.brand.count(),
    prisma.blogPost.count(),
    prisma.mobile.count({ where: { inStock: false } }),
    prisma.mobile.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { brand: true, images: { take: 1 } },
    }),
  ]);

  const stats = [
    { label: 'Total Phones', value: totalMobiles, icon: '📱', color: '#0077FF', bg: 'rgba(0,119,255,0.1)', href: '/admin/mobiles' },
    { label: 'Brands', value: totalBrands, icon: '🏷️', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', href: '/admin/brands' },
    { label: 'Blog Posts', value: totalPosts, icon: '📝', color: '#22C55E', bg: 'rgba(34,197,94,0.1)', href: '/admin/blog' },
    { label: 'Out of Stock', value: outOfStock, icon: '⚠️', color: '#EF4444', bg: 'rgba(239,68,68,0.1)', href: '/admin/mobiles' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Dashboard</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Welcome back! Here&apos;s what&apos;s happening.</p>
        </div>
        <Link href="/admin/mobiles/new" className="btn btn-primary">+ Add Phone</Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {stats.map(s => (
          <Link key={s.label} href={s.href} style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}>
              <div className="stat-card__icon" style={{ background: s.bg, color: s.color }}>
                {s.icon}
              </div>
              <div>
                <p className="stat-card__label">{s.label}</p>
                <p className="stat-card__value" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Recent Phones</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentMobiles.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, background: 'var(--surface-2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                  📱
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-2)' }}>{m.brand.name}</p>
                </div>
                <Link href={`/admin/mobiles/${m.id}`} className="btn btn-ghost btn-sm">Edit</Link>
              </div>
            ))}
          </div>
          <Link href="/admin/mobiles" className="btn btn-outline btn-sm btn-full" style={{ marginTop: 14 }}>View All Phones</Link>
        </div>

        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { href: '/admin/mobiles/new', label: '+ Add New Phone', desc: 'Upload a new mobile' },
              { href: '/admin/brands', label: '+ Add Brand', desc: 'Create a brand entry' },
              { href: '/admin/blog', label: '+ Write Blog Post', desc: 'Create SEO content' },
              { href: '/admin/seo', label: '⚙ SEO Settings', desc: 'Manage meta & schema' },
            ].map(a => (
              <Link key={a.href} href={a.href} style={{ display: 'flex', flexDirection: 'column', padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--r)', textDecoration: 'none', transition: 'var(--transition)' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--primary)' }}>{a.label}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{a.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
