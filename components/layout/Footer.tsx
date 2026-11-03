import Link from 'next/link';

interface Props { siteName: string; }

export function Footer({ siteName }: Props) {
  const year = new Date().getFullYear();
  return (
    <footer style={{
      background: 'var(--bg-dark)',
      color: 'rgba(255,255,255,0.7)',
      padding: '48px 0 24px',
      marginTop: '60px',
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginBottom: '40px' }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
              <span style={{ color: 'var(--primary)', fontSize: '1.7rem', fontWeight: 900 }}>Z</span>
              <span style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800 }}>{siteName}</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.5)' }}>
              Pakistan&apos;s leading mobile phone price comparison platform. Find the best deals and latest specs.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              {['📘', '🐦', '📸', '▶️'].map((icon, i) => (
                <a key={i} href="#" style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.08)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', transition: 'var(--transition)', textDecoration: 'none' }}>
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Quick Links</h4>
            {[
              { href: '/', label: 'Home' },
              { href: '/shop', label: 'All Mobiles' },
              { href: '/compare', label: 'Compare Phones' },
              { href: '/blog', label: 'Blog' },
              { href: '/contact', label: 'Contact Us' },
            ].map(l => (
              <Link key={l.href} href={l.href} style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.875rem', padding: '5px 0', transition: 'color 0.2s', textDecoration: 'none' }}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Brands */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Popular Brands</h4>
            {['Samsung', 'Apple', 'Vivo', 'Tecno', 'Infinix', 'Xiaomi', 'Realme', 'ZTE'].map(b => (
              <Link key={b} href={`/brand/${b.toLowerCase()}`} style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.875rem', padding: '5px 0', textDecoration: 'none' }}>
                {b}
              </Link>
            ))}
          </div>

          {/* Price Ranges */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price Ranges</h4>
            {[
              { label: 'Mobiles under 20,000', slug: '10k-20k' },
              { label: 'Mobiles under 30,000', slug: '20k-30k' },
              { label: 'Mobiles under 50,000', slug: '30k-50k' },
              { label: 'Mobiles 50K-80K', slug: '50k-80k' },
              { label: 'Mobiles 80K-100K', slug: '80k-100k' },
              { label: 'Mobiles above 1 Lac', slug: '100k-150k' },
            ].map(r => (
              <Link key={r.slug} href={`/category/${r.slug}`} style={{ display: 'block', color: 'rgba(255,255,255,0.55)', fontSize: '0.875rem', padding: '5px 0', textDecoration: 'none' }}>
                {r.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>
            © {year} {siteName}. All rights reserved. | Mobile Prices in Pakistan
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            {['Privacy Policy', 'Terms of Service', 'Sitemap'].map(t => (
              <a key={t} href="#" style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)', textDecoration: 'none' }}>{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
