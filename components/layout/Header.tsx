'use client';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import styles from './Header.module.css';
import { SearchSuggest } from './SearchSuggest';

interface Brand { id: string; name: string; slug: string; logo?: string | null; }
interface Props { brands: Brand[]; siteName: string; }

const priceRanges = [
  { label: '10,000 - 20,000', slug: '10k-20k' },
  { label: '20,000 - 30,000', slug: '20k-30k' },
  { label: '30,000 - 50,000', slug: '30k-50k' },
  { label: '50,000 - 80,000', slug: '50k-80k' },
  { label: '80,000 - 1,00,000', slug: '80k-100k' },
  { label: '1,00,000 - 1,50,000', slug: '100k-150k' },
  { label: '1,50,000 - 2,00,000', slug: '150k-200k' },
  { label: '2,00,000 - 5,00,000', slug: '200k-500k' },
];

export function Header({ brands, siteName }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const shopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (shopRef.current && !shopRef.current.contains(e.target as Node)) {
        setShopOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className="container">
          <div className={styles.inner}>
            {/* Hamburger — mobile only */}
            <button className={styles.hamburger} onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <span /><span /><span />
            </button>

            {/* Logo */}
            <Link href="/" className={styles.logo}>
              <span className={styles.logoIcon}>Z</span>
              <div>
                <span className={styles.logoText}>MOBILE</span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className={styles.nav}>
              <Link href="/" className={styles.navLink}>Home</Link>
              <div ref={shopRef} className={styles.shopDrop}>
                <button
                  className={`${styles.shopBtn} ${shopOpen ? styles.active : ''}`}
                  onClick={() => setShopOpen(!shopOpen)}
                >
                  Shop
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                    <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                {shopOpen && (
                  <div className={styles.dropdown}>
                    <div className={styles.dropdownInner}>
                      <div className={styles.priceGrid}>
                        {priceRanges.map(r => (
                          <Link key={r.slug} href={`/category/${r.slug}`} className={styles.dropLink} onClick={() => setShopOpen(false)}>
                            {r.label}
                          </Link>
                        ))}
                        <Link href="/category/keypad" className={styles.dropLink} onClick={() => setShopOpen(false)}>
                          Keypad Mobile
                        </Link>
                      </div>
                      <Link href="/shop" className={styles.viewAll} onClick={() => setShopOpen(false)}>
                        View all categories →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              <Link href="/compare" className={styles.navLink}>Compare</Link>
              <Link href="/blog" className={styles.navLink}>Blog</Link>
              <Link href="/contact" className={styles.navLink}>Contact</Link>
            </nav>

            {/* Desktop search bar with DB suggestions */}
            <SearchSuggest variant="desktop" />

            {/* Right actions */}
            <div className={styles.actions}>
              {mobileSearchOpen ? (
                <SearchSuggest
                  variant="mobile"
                  autoFocus
                  onClose={() => setMobileSearchOpen(false)}
                />
              ) : (
                <button className={`${styles.iconBtn} show-mobile`} onClick={() => setMobileSearchOpen(true)} aria-label="Search">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer — zmobiles style */}
      {menuOpen && (
        <div className={styles.overlay} onClick={() => setMenuOpen(false)}>
          <div className={styles.drawer} onClick={e => e.stopPropagation()}>
            <div className={styles.drawerHeader}>
              <div>
                <p className={styles.drawerHello}>HELLO THERE</p>
                <p className={styles.drawerTitle}>Menu</p>
              </div>
              <button onClick={() => setMenuOpen(false)} className={styles.closeBtn}>✕</button>
            </div>

            <nav className={styles.drawerNav}>
              <Link href="/" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
                Home
                <svg className={styles.drawerLinkChevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7"/></svg>
              </Link>
              <Link href="/shop" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                Shop all
                <svg className={styles.drawerLinkChevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7"/></svg>
              </Link>
              <Link href="/blog" className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
                Blog
                <svg className={styles.drawerLinkChevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7"/></svg>
              </Link>
            </nav>

            <div className={styles.drawerSection}>
              <p className={styles.drawerSectionLabel}>HELP</p>
              <Link href="/contact" className={styles.drawerSubLink} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                Contact us
                <svg className={styles.drawerLinkChevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7"/></svg>
              </Link>
              <Link href="/blog" className={styles.drawerSubLink} onClick={() => setMenuOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                About
                <svg className={styles.drawerLinkChevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7"/></svg>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
