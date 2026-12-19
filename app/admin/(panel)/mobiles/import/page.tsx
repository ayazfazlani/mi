import { prisma } from '@/lib/prisma';
import BulkMobileImport from '@/components/admin/BulkMobileImport';

export default async function BulkMobileImportPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true },
  });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Bulk Import Mobiles</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>
          Download the guided Excel template, select one brand, validate your rows, then import them together.
        </p>
      </div>
      <BulkMobileImport brands={brands} />
    </div>
  );
}
