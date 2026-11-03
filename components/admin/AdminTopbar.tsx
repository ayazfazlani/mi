'use client';
import { signOut } from 'next-auth/react';

interface Props {
  user?: {
    email?: string | null;
  };
}

export function AdminTopbar({ user }: Props) {
  return (
    <div className="admin-topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <h1 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>Admin Panel</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, background: 'var(--grad-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>
            {user?.email?.[0]?.toUpperCase() || 'A'}
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-2)', display: 'none' }} className="hide-mobile">
            {user?.email}
          </span>
        </div>
        <button onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="btn btn-ghost btn-sm">
          Sign Out
        </button>
      </div>
    </div>
  );
}
