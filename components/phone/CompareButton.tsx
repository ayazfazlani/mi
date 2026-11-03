'use client';

import { useCompare, CompareItem } from '@/hooks/useCompare';

interface Props {
  item: CompareItem;
  variant?: 'primary' | 'outline' | 'chip' | 'icon';
  className?: string;
  label?: string;
}

export function CompareButton({ item, variant = 'outline', className = '', label }: Props) {
  const { isInCompare, toggle, hydrated } = useCompare();
  const active = hydrated && isInCompare(item.id);

  const text = label || (active ? '✓ In Compare' : '📊 Add to Compare');

  if (variant === 'chip') {
    return (
      <button
        type="button"
        className={`compare-chip ${active ? 'active' : ''} ${className}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(item);
        }}
        aria-pressed={active}
      >
        {active ? '✓ Comparing' : '+ Compare'}
      </button>
    );
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        className={`compare-icon-btn ${active ? 'active' : ''} ${className}`}
        title={active ? 'Remove from compare' : 'Add to compare'}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(item);
        }}
        aria-pressed={active}
      >
        {active ? '✓' : '⇄'}
      </button>
    );
  }

  const btnClass =
    variant === 'primary'
      ? `btn btn-primary btn-full ${className}`
      : `btn btn-outline btn-full ${className}`;

  return (
    <button
      type="button"
      className={btnClass}
      onClick={() => toggle(item)}
      aria-pressed={active}
      style={
        variant === 'outline' && !active
          ? {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginTop: 10,
              padding: '8px',
              fontSize: '0.78rem',
              color: 'var(--text-2)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r)',
              background: 'var(--surface)',
              width: '100%',
              cursor: 'pointer',
            }
          : active
            ? {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 10,
                padding: '8px',
                fontSize: '0.78rem',
                color: 'var(--primary)',
                border: '1px solid var(--primary)',
                borderRadius: 'var(--r)',
                background: 'rgba(33,150,243,0.06)',
                width: '100%',
                cursor: 'pointer',
                fontWeight: 600,
              }
            : undefined
      }
    >
      {text}
    </button>
  );
}
