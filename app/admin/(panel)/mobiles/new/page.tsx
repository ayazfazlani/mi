import { prisma } from '@/lib/prisma';
import MobileForm from '@/components/admin/MobileForm';

export default async function AddMobilePage() {
  const brands = await prisma.brand.findMany({
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true },
  });

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Add New Phone</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Fill in the details to list a new phone</p>
      </div>
      <MobileForm brands={brands} />
    </div>
  );
}
