'use client';

import Link from 'next/link';
import { useCompare, CompareItem } from '@/hooks/useCompare';

interface Props {
  item: CompareItem;
  whatsappUrl: string;
}

export function DetailCompareBar({ item, whatsappUrl }: Props) {
  const { add, isInCompare, idsQuery, count } = useCompare();
  const inCompare = isInCompare(item.id);

  return (
    <div className="detail-bottom-bar">
      <Link href="#product-tabs" className="detail-bottom-bar__tab">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
        Specs
      </Link>
      <Link href="#product-tabs" className="detail-bottom-bar__tab">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
        Reviews
      </Link>
      {count >= 2 && inCompare ? (
        <Link href={`/compare?ids=${idsQuery}`} className="detail-bottom-bar__tab">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 7h12m0 0l-4-4m4 4l-4 4M16 17H4m0 0l4-4m-4 4l4 4"/></svg>
          Compare
        </Link>
      ) : (
        <button type="button" className="detail-bottom-bar__tab" onClick={() => add(item)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 7h12m0 0l-4-4m4 4l-4 4M16 17H4m0 0l4-4m-4 4l4 4"/></svg>
          {inCompare ? 'Added' : 'Compare'}
        </button>
      )}
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="detail-bottom-bar__cta">
        📩 Inquiry
      </a>
    </div>
  );
}
