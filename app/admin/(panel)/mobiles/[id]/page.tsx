import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import MobileForm from '@/components/admin/MobileForm';
import Link from 'next/link';

export default async function EditMobilePage({ params }: { params: { id: string } }) {
  const [mobile, brands] = await Promise.all([
    prisma.mobile.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        priceHistory: { orderBy: { date: 'desc' }, take: 10 },
      },
    }),
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
  ]);

  if (!mobile) notFound();

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Edit Phone</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>{mobile.name}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href={`/mobile/${mobile.slug}`} target="_blank" className="btn btn-outline btn-sm">
            View on Site ↗
          </Link>
        </div>
      </div>

      {/* Price History Widget */}
      {mobile.priceHistory.length > 0 && (
        <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>Price History</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
            {mobile.priceHistory.map((h) => (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'var(--surface-2)', borderRadius: 8 }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.9rem' }}>
                  PKR {h.price.toLocaleString('en-PK')}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>
                  {new Date(h.date).toLocaleDateString('en-PK')} {h.note ? `— ${h.note}` : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <MobileForm brands={brands} initialData={mobile} isEdit />
    </div>
  );
}
