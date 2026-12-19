export const MAX_MOBILE_IMPORT_ROWS = 250;

export const MOBILE_IMPORT_COLUMNS = [
  { key: 'name', header: 'Phone Name (required)' },
  { key: 'slug', header: 'URL Slug (optional)' },
  { key: 'price', header: 'Price in PKR (required)' },
  { key: 'oldPrice', header: 'Old Price in PKR' },
  { key: 'description', header: 'Description' },
  { key: 'inStock', header: 'In Stock (true/false)' },
  { key: 'featured', header: 'Featured (true/false)' },
  { key: 'isNew', header: 'Mark as New (true/false)' },
  { key: 'imageUrls', header: 'Image URLs (separate with |)' },
  { key: 'categorySlugs', header: 'Category Slugs (separate with ;)' },
  { key: 'mainCamera', header: 'Main Camera' },
  { key: 'selfieCamera', header: 'Selfie Camera' },
  { key: 'ram', header: 'RAM' },
  { key: 'storage', header: 'Storage' },
  { key: 'display', header: 'Display' },
  { key: 'refreshRate', header: 'Refresh Rate' },
  { key: 'battery', header: 'Battery' },
  { key: 'charging', header: 'Charging' },
  { key: 'chipset', header: 'Chipset' },
  { key: 'os', header: 'Operating System' },
  { key: 'gaming', header: 'Gaming / GPU' },
  { key: 'metaTitle', header: 'SEO Meta Title' },
  { key: 'metaDesc', header: 'SEO Meta Description' },
  { key: 'ogImage', header: 'SEO Social Image URL' },
] as const;

export type MobileImportRow = {
  rowNumber: number;
  name: string;
  slug?: string;
  price: string | number;
  oldPrice?: string | number;
  description?: string;
  inStock?: boolean;
  featured?: boolean;
  isNew?: boolean;
  imageUrls: string[];
  categorySlugs: string[];
  mainCamera?: string;
  selfieCamera?: string;
  ram?: string;
  storage?: string;
  display?: string;
  refreshRate?: string;
  battery?: string;
  charging?: string;
  chipset?: string;
  os?: string;
  gaming?: string;
  metaTitle?: string;
  metaDesc?: string;
  ogImage?: string;
  fullSpecs: Record<string, Record<string, string>>;
};

export type MobileImportIssue = {
  row: number;
  message: string;
};
