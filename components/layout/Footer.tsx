import Link from 'next/link';
import { PRICE_RANGES } from '@/lib/shop-filters';

interface Props {
  siteName: string;
  socialLinks?: { facebook?: string; instagram?: string; twitter?: string };
}

export function Footer({ siteName, socialLinks = {} }: Props) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', marginBottom: '40px' }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '12px' }}>
              <span aria-hidden="true" style={{ width: 30, height: 30, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 7, background: 'var(--primary)', color: 'white', fontSize: '0.72rem', fontWeight: 900 }}>TM</span>
              <span style={{ color: 'white', fontSize: '1.2rem', fontWeight: 800 }}>The Mobile</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.5)' }}>
              Pakistan&apos;s leading mobile phone price comparison platform. Find the best deals and latest specs.
            </p>
            <div className="site-footer__socials">
              {[
                { href: socialLinks.facebook, label: 'Facebook', icon: '📘' },
                { href: socialLinks.twitter, label: 'Twitter/X', icon: '🐦' },
                { href: socialLinks.instagram, label: 'Instagram', icon: '📸' },
              ].filter((social) => social.href).map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="site-footer__social">
                  {social.icon}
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
              <Link key={l.href} href={l.href} className="site-footer__link">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Brands */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Popular Brands</h4>
            {['Samsung', 'Apple', 'Vivo', 'Tecno', 'Infinix', 'Xiaomi', 'Realme', 'ZTE'].map(b => (
              <Link key={b} href={`/brand/${b.toLowerCase()}`} className="site-footer__link">
                {b}
              </Link>
            ))}
          </div>

          {/* Price Ranges */}
          <div>
            <h4 style={{ color: 'white', fontWeight: 700, marginBottom: 14, fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price Ranges</h4>
            {PRICE_RANGES.map(r => (
              <Link key={r.slug} href={`/category/${r.slug}`} className="site-footer__link">
                Mobiles {r.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            © {year} {siteName}. All rights reserved. | Mobile Prices in Pakistan
          </p>
          <div className="site-footer__bottom-links">
            <Link href="/sitemap.xml" className="site-footer__link">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
