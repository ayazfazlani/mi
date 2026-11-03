import slugify from 'slugify';

export function createSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, trim: true });
}

/** Turn Google/Bing image search page links into direct image URLs. */
export function normalizeImageUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '');

    // Google Images result page: .../imgres?imgurl=<actual>
    if (host === 'google.com' || host.endsWith('.google.com')) {
      const imgurl = parsed.searchParams.get('imgurl');
      if (imgurl) return normalizeImageUrl(decodeURIComponent(imgurl));
    }

    // Bing image viewer: .../images/search?mediaurl=<actual>
    if (host === 'bing.com' || host.endsWith('.bing.com')) {
      const mediaurl = parsed.searchParams.get('mediaurl');
      if (mediaurl) return normalizeImageUrl(decodeURIComponent(mediaurl));
    }

    return trimmed;
  } catch {
    return trimmed;
  }
}

const OPTIMIZED_IMAGE_HOSTS = [
  'res.cloudinary.com',
  'images.unsplash.com',
  'upload.wikimedia.org',
];

export function shouldOptimizeImage(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return OPTIMIZED_IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

// Alias for createSlug — used in API routes and admin components
export const generateSlug = createSlug;

export function formatPKR(amount: number): string {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPKRShort(amount: number): string {
  if (amount >= 100000) return `PKR ${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `PKR ${(amount / 1000).toFixed(0)}K`;
  return `PKR ${amount}`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function calculateDiscount(oldPrice: number, newPrice: number): number {
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
}

export function generateMetaTitle(name: string, suffix?: string): string {
  const base = `${name} Price in Pakistan`;
  return suffix ? `${base} - ${suffix}` : base;
}

export function generateMetaDesc(name: string, brand: string, price: number): string {
  return `${name} price in Pakistan is PKR ${price.toLocaleString()}. Check full specs, features, reviews and price history of ${brand} ${name} in Pakistan.`;
}
