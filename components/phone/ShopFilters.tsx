'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import {
  BATTERY_OPTIONS,
  CAMERA_OPTIONS,
  CHARGING_OPTIONS,
  PRICE_RANGE_BY_SLUG,
  PRICE_RANGES,
  RAM_OPTIONS,
  REFRESH_OPTIONS,
  SORT_OPTIONS,
  STORAGE_OPTIONS,
} from '@/lib/shop-filters';

interface Brand {
  id: string;
  name: string;
  slug: string;
}

interface Props {
  brands: Brand[];
  totalResults: number;
  /** Hide brand list when already on a brand page */
  hideBrand?: boolean;
  basePath?: string;
  baseMin?: string;
  baseMax?: string;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={`filter-chip ${active ? 'active' : ''}`} onClick={onClick}>
      {children}
    </button>
  );
}

export function ShopFilters({
  brands,
  totalResults,
  hideBrand = false,
  basePath,
  baseMin,
  baseMax,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const path = basePath || pathname;
  const categorySlug = pathname.match(/^\/category\/([^/]+)$/)?.[1];
  const routeBrand = pathname.match(/^\/brand\/([^/]+)$/)?.[1];
  const pathRange = categorySlug ? PRICE_RANGE_BY_SLUG[categorySlug as keyof typeof PRICE_RANGE_BY_SLUG] : undefined;

  const current = useMemo(() => ({
    brand: searchParams.get('brand') || '',
    min: searchParams.get('min') || '',
    max: searchParams.get('max') || '',
    ram: searchParams.get('ram') || '',
    storage: searchParams.get('storage') || '',
    refresh: searchParams.get('refresh') || '',
    charging: searchParams.get('charging') || '',
    battery: searchParams.get('battery') || '',
    camera: searchParams.get('camera') || '',
    stock: searchParams.get('stock') || '',
    sort: searchParams.get('sort') || 'latest',
    featured: searchParams.get('featured') || '',
    q: searchParams.get('q') || '',
  }), [searchParams]);

  const effectiveMin = current.min || baseMin || (pathRange ? String(pathRange.min) : '');
  const effectiveMax = current.max || baseMax || (pathRange?.max !== undefined ? String(pathRange.max) : '');
  const [minInput, setMinInput] = useState(effectiveMin);
  const [maxInput, setMaxInput] = useState(effectiveMax);

  useEffect(() => {
    setMinInput(effectiveMin);
    setMaxInput(effectiveMax);
  }, [effectiveMin, effectiveMax]);

  const activeCount = [
    current.brand, effectiveMin || effectiveMax, current.ram, current.storage,
    current.refresh, current.charging, current.battery, current.camera,
    current.stock, current.featured,
  ].filter(Boolean).length;

  const pushFilters = (patch: Record<string, string | undefined>) => {
    const next = { ...current, ...patch, page: undefined };
    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, val]) => {
      if (!val) return;
      if (key === 'sort' && val === 'latest') return;
      params.set(key, val);
    });
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${path}?${qs}` : path);
      setMobileOpen(false);
    });
  };

  const toggle = (key: keyof typeof current, value: string) => {
    pushFilters({ [key]: current[key] === value ? undefined : value });
  };

  const selectPrice = (min?: number, max?: number) => {
    const minStr = min !== undefined ? String(min) : '';
    const maxStr = max !== undefined ? String(max) : '';
    const same = effectiveMin === minStr && effectiveMax === maxStr;
    if (same) {
      const params = new URLSearchParams();
      Object.entries(current).forEach(([key, value]) => {
        if (key === 'min' || key === 'max' || key === 'sort' && value === 'latest' || !value) return;
        params.set(key, value);
      });
      const query = params.toString();
      startTransition(() => {
        router.push(query ? `/shop?${query}` : '/shop');
        setMobileOpen(false);
      });
      return;
    }

    const range = PRICE_RANGES.find((candidate) =>
      candidate.min === min && candidate.max === max
    );
    if (range) {
      const params = new URLSearchParams();
      Object.entries(current).forEach(([key, value]) => {
        if (key === 'min' || key === 'max' || key === 'page' || key === 'sort' && value === 'latest' || !value) return;
        params.set(key, value);
      });
      if (routeBrand && !params.has('brand')) params.set('brand', routeBrand);
      const query = params.toString();
      startTransition(() => {
        router.push(query ? `/category/${range.slug}?${query}` : `/category/${range.slug}`);
        setMobileOpen(false);
      });
      return;
    }

    pushFilters({
      min: minStr || undefined,
      max: maxStr || undefined,
    });
  };

  const clearAll = () => {
    startTransition(() => {
      router.push(path);
      setMobileOpen(false);
    });
  };

  const renderSidebar = (inDrawer = false) => (
    <aside className={`filter-sidebar ${pending ? 'is-pending' : ''} ${inDrawer ? 'in-drawer' : ''}`}>
      {!inDrawer && (
        <div className="filter-sidebar__head">
          <h3>Filters</h3>
          {activeCount > 0 && (
            <button type="button" className="filter-clear" onClick={clearAll}>
              Clear ({activeCount})
            </button>
          )}
        </div>
      )}

      {inDrawer && activeCount > 0 && (
        <div className="filter-sidebar__head">
          <span />
          <button type="button" className="filter-clear" onClick={clearAll}>
            Clear ({activeCount})
          </button>
        </div>
      )}

      <div className="filter-group">
        <h4>Sort By</h4>
        <select
          className="form-input form-select"
          value={current.sort}
          onChange={(e) => pushFilters({ sort: e.target.value })}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {!hideBrand && (
        <div className="filter-group">
          <h4>Brand</h4>
          <div className="filter-chip-wrap">
            {brands.map((b) => (
              <Chip
                key={b.id}
                active={current.brand === b.slug}
                onClick={() => toggle('brand', b.slug)}
              >
                {b.name}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="filter-group">
        <h4>Price Range (PKR)</h4>
        <div className="filter-chip-wrap">
          {PRICE_RANGES.map((r) => {
            const minStr = String(r.min);
            const maxStr = r.max !== undefined ? String(r.max) : '';
            const active = (!current.min && !current.max && pathRange?.slug === r.slug)
              || (effectiveMin === minStr && effectiveMax === maxStr);
            return (
              <Chip key={r.label} active={active} onClick={() => selectPrice(r.min, r.max)}>
                {r.label}
              </Chip>
            );
          })}
        </div>
        <div className="filter-price-inputs">
          <input
            type="number"
            className="form-input"
            placeholder="Min"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
          />
          <span>–</span>
          <input
            type="number"
            className="form-input"
            placeholder="Max"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => pushFilters({
              min: minInput || undefined,
              max: maxInput || undefined,
            })}
          >
            Go
          </button>
        </div>
      </div>

      <div className="filter-group">
        <h4>RAM</h4>
        <div className="filter-chip-wrap">
          {RAM_OPTIONS.map((r) => (
            <Chip key={r} active={current.ram === r} onClick={() => toggle('ram', r)}>{r}</Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Storage</h4>
        <div className="filter-chip-wrap">
          {STORAGE_OPTIONS.map((s) => (
            <Chip key={s} active={current.storage === s} onClick={() => toggle('storage', s)}>{s}</Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Display / FPS</h4>
        <div className="filter-chip-wrap">
          {REFRESH_OPTIONS.map((r) => (
            <Chip key={r} active={current.refresh === r} onClick={() => toggle('refresh', r)}>{r}</Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Fast Charging</h4>
        <div className="filter-chip-wrap">
          {CHARGING_OPTIONS.map((c) => (
            <Chip
              key={c.value}
              active={current.charging === c.value}
              onClick={() => toggle('charging', c.value)}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Battery</h4>
        <div className="filter-chip-wrap">
          {BATTERY_OPTIONS.map((b) => (
            <Chip
              key={b.value}
              active={current.battery === b.value}
              onClick={() => toggle('battery', b.value)}
            >
              {b.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Main Camera</h4>
        <div className="filter-chip-wrap">
          {CAMERA_OPTIONS.map((c) => (
            <Chip
              key={c.value}
              active={current.camera === c.value}
              onClick={() => toggle('camera', c.value)}
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Availability</h4>
        <div className="filter-chip-wrap">
          <Chip active={current.stock === '1'} onClick={() => toggle('stock', '1')}>In Stock</Chip>
          <Chip active={current.featured === '1'} onClick={() => toggle('featured', '1')}>Featured</Chip>
        </div>
      </div>

      <p className="filter-sidebar__count">{totalResults} phones match</p>
    </aside>
  );

  return (
    <>
      <div className="filter-mobile-bar">
        <button type="button" className="btn btn-outline" onClick={() => setMobileOpen(true)}>
          Filters{activeCount > 0 ? ` (${activeCount})` : ''}
        </button>
        <select
          className="form-input form-select"
          style={{ width: 'auto', minWidth: 150 }}
          value={current.sort}
          onChange={(e) => pushFilters({ sort: e.target.value })}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-sidebar-desktop">
        {renderSidebar(false)}
      </div>

      {mobileOpen && (
        <div className="filter-drawer" role="dialog" aria-modal="true">
          <div className="filter-drawer__backdrop" onClick={() => setMobileOpen(false)} />
          <div className="filter-drawer__panel">
            <div className="filter-drawer__top">
              <strong>Filters</strong>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close filters">✕</button>
            </div>
            {renderSidebar(true)}
          </div>
        </div>
      )}
    </>
  );
}
