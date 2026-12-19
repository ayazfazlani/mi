'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { section: 'CONTENT' },
  { href: '/admin/mobiles', icon: '📱', label: 'Mobiles' },
  { href: '/admin/mobiles/import', icon: '📥', label: 'Bulk Import' },
  { href: '/admin/brands', icon: '🏷️', label: 'Brands' },
  { href: '/admin/categories', icon: '📂', label: 'Categories' },
  { href: '/admin/blog', icon: '📝', label: 'Blog Posts' },
  { section: 'SETTINGS' },
  { href: '/admin/seo', icon: '🔍', label: 'SEO Settings' },
  { section: 'SITE' },
  { href: '/', icon: '🌐', label: 'View Site', external: true },
];

export function AdminSidebar() {
  const path = usePathname();
  return (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: 'var(--primary)', fontSize: '1.5rem', fontWeight: 900 }}>Z</span>
          <span style={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>Admin Panel</span>
        </div>
        <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>Mobile Store Management</p>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, paddingTop: 8 }}>
        {NAV.map((item, i) => {
          if ('section' in item) {
            return <p key={i} className="admin-nav-section">{item.section}</p>;
          }
          const isActive = path === item.href
            || (item.href !== '/admin/dashboard'
              && path.startsWith(`${item.href}/`)
              && !(item.href === '/admin/mobiles' && path.startsWith('/admin/mobiles/import')));
          return (
            <Link
              key={item.href}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              className={`admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <span style={{ fontSize: '1rem', minWidth: 20 }}>{item.icon}</span>
              {item.label}
              {item.external && <span style={{ marginLeft: 'auto', fontSize: '0.65rem', opacity: 0.4 }}>↗</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)', textAlign: 'center' }}>
        Mobile Store Admin v1.0
      </div>
    </aside>
  );
}
