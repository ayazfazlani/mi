import { Prisma } from '@prisma/client';

export const PRICE_RANGES = [
  { label: 'Under 20,000', slug: 'under-20k', min: 0, max: 20000 },
  { label: '20,000 – 30,000', slug: '20k-30k', min: 20000, max: 30000 },
  { label: '30,000 – 50,000', slug: '30k-50k', min: 30000, max: 50000 },
  { label: '50,000 – 80,000', slug: '50k-80k', min: 50000, max: 80000 },
  { label: '80,000 – 100,000', slug: '80k-100k', min: 80000, max: 100000 },
  { label: '100,000 – 150,000', slug: '100k-150k', min: 100000, max: 150000 },
  { label: '150,000 – 200,000', slug: '150k-200k', min: 150000, max: 200000 },
  { label: '200,000 – 500,000', slug: '200k-500k', min: 200000, max: 500000 },
] as const;

export const PRICE_RANGE_BY_SLUG = Object.fromEntries(
  PRICE_RANGES.map((range) => [range.slug, range])
) as Record<(typeof PRICE_RANGES)[number]['slug'], (typeof PRICE_RANGES)[number]>;

export const RAM_OPTIONS = ['2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB'];
export const STORAGE_OPTIONS = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];
export const REFRESH_OPTIONS = ['60Hz', '90Hz', '120Hz', '144Hz', '165Hz'];
export const CHARGING_OPTIONS = [
  { label: '18W+', value: '18W' },
  { label: '25W+', value: '25W' },
  { label: '33W+', value: '33W' },
  { label: '45W+', value: '45W' },
  { label: '65W+', value: '65W' },
  { label: '80W+', value: '80W' },
  { label: '100W+', value: '100W' },
];
export const BATTERY_OPTIONS = [
  { label: '4000mAh+', value: '4000' },
  { label: '5000mAh+', value: '5000' },
  { label: '6000mAh+', value: '6000' },
];
export const CAMERA_OPTIONS = [
  { label: '48MP+', value: '48' },
  { label: '50MP+', value: '50' },
  { label: '64MP+', value: '64' },
  { label: '108MP+', value: '108' },
  { label: '200MP+', value: '200' },
];

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A–Z' },
];

export type ShopFilterValues = {
  brand?: string;
  min?: string;
  max?: string;
  ram?: string;
  storage?: string;
  refresh?: string;
  charging?: string;
  battery?: string;
  camera?: string;
  stock?: string;
  sort?: string;
  featured?: string;
  q?: string;
  page?: string;
};

export function buildMobileWhere(filters: ShopFilterValues, brandId?: string) {
  const where: Prisma.MobileWhereInput = {};

  if (brandId) where.brandId = brandId;
  else if (filters.brand) where.brand = { slug: filters.brand };

  const minPrice = filters.min ? parseInt(filters.min, 10) : undefined;
  const maxPrice = filters.max ? parseInt(filters.max, 10) : undefined;
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) where.price.gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) where.price.lte = maxPrice;
  }

  if (filters.ram) where.ram = { contains: filters.ram, mode: 'insensitive' };
  if (filters.storage) where.storage = { contains: filters.storage, mode: 'insensitive' };
  if (filters.refresh) where.refreshRate = { contains: filters.refresh.replace(/Hz$/i, ''), mode: 'insensitive' };
  if (filters.charging) where.charging = { contains: filters.charging, mode: 'insensitive' };
  if (filters.battery) where.battery = { contains: filters.battery, mode: 'insensitive' };
  if (filters.camera) where.mainCamera = { contains: filters.camera, mode: 'insensitive' };
  if (filters.stock === '1') where.inStock = true;
  if (filters.featured === '1') where.featured = true;

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: 'insensitive' } },
      { brand: { name: { contains: filters.q, mode: 'insensitive' } } },
    ];
  }

  return where;
}

export function buildOrderBy(sort?: string) {
  if (sort === 'price_asc') return { price: 'asc' as const };
  if (sort === 'price_desc') return { price: 'desc' as const };
  if (sort === 'name') return { name: 'asc' as const };
  return { createdAt: 'desc' as const };
}

export function filtersToParams(filters: Record<string, string | undefined | null>) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val && !(key === 'sort' && val === 'latest') && !(key === 'page' && val === '1')) {
      params.set(key, val);
    }
  });
  return params;
}
