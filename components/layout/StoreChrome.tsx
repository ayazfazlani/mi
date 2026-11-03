'use client';

import { usePathname } from 'next/navigation';
import { CompareTray } from '@/components/phone/CompareTray';

export function StoreChrome({
  header,
  footer,
  whatsapp,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  whatsapp: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <main style={{ minHeight: 'calc(100vh - 68px)' }}>
        {children}
      </main>
      {footer}
      <CompareTray />
      {whatsapp}
    </>
  );
}
