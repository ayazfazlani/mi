'use client';

import Image, { ImageProps } from 'next/image';
import { normalizeImageUrl, shouldOptimizeImage } from '@/lib/utils';

type Props = Omit<ImageProps, 'src'> & {
  src?: string | null;
};

/** next/image wrapper for user-pasted URLs (Google search links, random hosts, etc.). */
export function RemoteImage({ src, alt, ...props }: Props) {
  const url = normalizeImageUrl(src);
  if (!url) return null;

  return (
    <Image
      {...props}
      src={url}
      alt={alt}
      unoptimized={!shouldOptimizeImage(url)}
    />
  );
}
