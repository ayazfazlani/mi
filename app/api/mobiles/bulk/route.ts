import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateSlug } from '@/lib/utils';
import { MAX_MOBILE_IMPORT_ROWS, type MobileImportIssue, type MobileImportRow } from '@/lib/mobile-import';

type ValidatedMobile = Omit<MobileImportRow, 'rowNumber' | 'price' | 'oldPrice'> & {
  rowNumber: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number | null;
};

function isImportRequest(value: unknown): value is { brandId?: unknown; rows?: unknown; dryRun?: unknown } {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function optionalText(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text || undefined;
}

function parseInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) ? parsed : undefined;
  }
  return undefined;
}

function parseBoolean(value: unknown, fallback: boolean): boolean | undefined {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', 'yes', '1'].includes(normalized)) return true;
    if (['false', 'no', '0'].includes(normalized)) return false;
  }
  return undefined;
}

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeRow(input: unknown, index: number, issues: MobileImportIssue[]): ValidatedMobile | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    issues.push({ row: index + 2, message: 'Mobile row must contain a valid object of fields.' });
    return null;
  }
  const row = input as Partial<MobileImportRow>;
  const rowNumber = Number.isInteger(row.rowNumber) && Number(row.rowNumber) > 1 ? Number(row.rowNumber) : index + 2;
  const name = typeof row.name === 'string' ? row.name.trim() : '';
  if (!name) {
    issues.push({ row: rowNumber, message: 'Phone Name is required.' });
    return null;
  }
  if (name.length > 150) {
    issues.push({ row: rowNumber, message: 'Phone Name must be 150 characters or fewer.' });
    return null;
  }

  const price = parseInteger(row.price);
  if (price === undefined) issues.push({ row: rowNumber, message: 'Price must be a whole number in PKR.' });
  const oldPrice = row.oldPrice === undefined || row.oldPrice === null || row.oldPrice === ''
    ? null
    : parseInteger(row.oldPrice);
  if (row.oldPrice !== undefined && row.oldPrice !== null && row.oldPrice !== '' && oldPrice === undefined) {
    issues.push({ row: rowNumber, message: 'Old Price must be blank or a whole number in PKR.' });
  }

  const slugInput = typeof row.slug === 'string' ? row.slug.trim() : '';
  if (row.slug !== undefined && row.slug !== null && typeof row.slug !== 'string') {
    issues.push({ row: rowNumber, message: 'URL Slug must be text or blank.' });
  }
  if (slugInput.length > 200) {
    issues.push({ row: rowNumber, message: 'URL Slug must be 200 characters or fewer.' });
  }
  const slug = slugInput ? generateSlug(slugInput) : generateSlug(name);
  if (!slug) issues.push({ row: rowNumber, message: 'A URL Slug could not be generated from this phone name.' });

  const inStock = parseBoolean(row.inStock, true);
  const featured = parseBoolean(row.featured, false);
  const isNew = parseBoolean(row.isNew, true);
  if (inStock === undefined) issues.push({ row: rowNumber, message: 'In Stock must be true or false.' });
  if (featured === undefined) issues.push({ row: rowNumber, message: 'Featured must be true or false.' });
  if (isNew === undefined) issues.push({ row: rowNumber, message: 'Mark as New must be true or false.' });

  const imageUrls = Array.isArray(row.imageUrls) ? row.imageUrls : [];
  if (row.imageUrls !== undefined && !Array.isArray(row.imageUrls)) {
    issues.push({ row: rowNumber, message: 'Image URLs must be provided as a list.' });
  }
  if (imageUrls.length > 10) issues.push({ row: rowNumber, message: 'Use no more than 10 image URLs per phone.' });
  imageUrls.forEach((url) => {
    if (typeof url !== 'string' || !isHttpUrl(url.trim())) {
      issues.push({ row: rowNumber, message: `Invalid image URL: ${String(url)}. Use a public HTTP or HTTPS image URL.` });
    } else if (url.trim().length > 2048) {
      issues.push({ row: rowNumber, message: 'Image URLs must be 2,048 characters or fewer.' });
    }
  });

  const categorySlugs = Array.isArray(row.categorySlugs)
    ? Array.from(new Set(row.categorySlugs.filter((slug): slug is string => typeof slug === 'string').map((slug) => slug.trim()).filter(Boolean)))
    : [];
  if (row.categorySlugs !== undefined && !Array.isArray(row.categorySlugs)) {
    issues.push({ row: rowNumber, message: 'Category Slugs must be provided as a list.' });
  }
  if (Array.isArray(row.categorySlugs) && row.categorySlugs.some((slug) => typeof slug !== 'string')) {
    issues.push({ row: rowNumber, message: 'Each Category Slug must be text.' });
  }
  const textFields = [
    'description', 'mainCamera', 'selfieCamera', 'ram', 'storage', 'display', 'refreshRate',
    'battery', 'charging', 'chipset', 'os', 'gaming', 'metaTitle', 'metaDesc', 'ogImage',
  ] as const;
  for (const field of textFields) {
    const value = row[field];
    if (value !== undefined && value !== null && typeof value !== 'string') {
      issues.push({ row: rowNumber, message: `${field} must be text.` });
    }
  }
  const normalizedText = Object.fromEntries(
    textFields.map((field) => [field, optionalText(row[field])]),
  );

  if (normalizedText.description && normalizedText.description.length > 10000) {
    issues.push({ row: rowNumber, message: 'Description must be 10,000 characters or fewer.' });
  }
  for (const field of textFields.filter((field) => !['description', 'metaTitle', 'metaDesc', 'ogImage'].includes(field))) {
    if (normalizedText[field] && normalizedText[field]!.length > 1000) {
      issues.push({ row: rowNumber, message: `${field} must be 1,000 characters or fewer.` });
    }
  }
  if (normalizedText.metaTitle && normalizedText.metaTitle.length > 200) {
    issues.push({ row: rowNumber, message: 'SEO Meta Title must be 200 characters or fewer.' });
  }
  if (normalizedText.metaDesc && normalizedText.metaDesc.length > 160) {
    issues.push({ row: rowNumber, message: 'SEO Meta Description must be 160 characters or fewer.' });
  }
  if (normalizedText.ogImage && !isHttpUrl(normalizedText.ogImage)) {
    issues.push({ row: rowNumber, message: 'SEO Social Image URL must be a public HTTP or HTTPS URL.' });
  }
  if (normalizedText.ogImage && normalizedText.ogImage.length > 2048) {
    issues.push({ row: rowNumber, message: 'SEO Social Image URL must be 2,048 characters or fewer.' });
  }

  const fullSpecs: Record<string, Record<string, string>> = {};
  if (row.fullSpecs !== undefined && row.fullSpecs !== null && (typeof row.fullSpecs !== 'object' || Array.isArray(row.fullSpecs))) {
    issues.push({ row: rowNumber, message: 'Detailed specifications must be grouped into sections.' });
  }
  if (row.fullSpecs && typeof row.fullSpecs === 'object' && !Array.isArray(row.fullSpecs)) {
    if (Object.keys(row.fullSpecs).length > 30) {
      issues.push({ row: rowNumber, message: 'Use no more than 30 detailed specification sections per mobile.' });
    }
    let specificationCount = 0;
    for (const [section, entries] of Object.entries(row.fullSpecs)) {
      if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
        issues.push({ row: rowNumber, message: `Specifications in "${section}" must be key/value pairs.` });
        continue;
      }
      const cleanSection = section.trim();
      if (!cleanSection) continue;
      if (cleanSection.length > 100) {
        issues.push({ row: rowNumber, message: 'Specification section names must be 100 characters or fewer.' });
        continue;
      }
      fullSpecs[cleanSection] = {};
      for (const [key, value] of Object.entries(entries)) {
        specificationCount += 1;
        if (typeof value !== 'string') {
          issues.push({ row: rowNumber, message: `Specification values in "${section}" must be text.` });
          continue;
        }
        const cleanKey = key.trim();
        const cleanValue = value.trim();
        if (cleanKey.length > 150) {
          issues.push({ row: rowNumber, message: `Specification labels in "${section}" must be 150 characters or fewer.` });
          continue;
        }
        if (cleanValue.length > 1000) {
          issues.push({ row: rowNumber, message: `Specification values in "${section}" must be 1,000 characters or fewer.` });
          continue;
        }
        if (cleanKey && cleanValue) fullSpecs[cleanSection][cleanKey] = cleanValue;
      }
    }
    if (specificationCount > 500) {
      issues.push({ row: rowNumber, message: 'Use no more than 500 detailed specifications per mobile.' });
    }
  }

  if (price === undefined || inStock === undefined || featured === undefined || isNew === undefined || !slug) return null;
  return {
    ...row,
    ...normalizedText,
    rowNumber,
    name,
    slug,
    price,
    oldPrice: oldPrice ?? null,
    inStock,
    featured,
    isNew,
    imageUrls: imageUrls.filter((url): url is string => typeof url === 'string').map((url) => url.trim()),
    categorySlugs,
    fullSpecs,
  };
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let requestBody: unknown;
  try {
    requestBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }
  if (!isImportRequest(requestBody)) {
    return NextResponse.json({ error: 'Request body must be a JSON object.' }, { status: 400 });
  }
  const body = requestBody;

  if (typeof body.brandId !== 'string' || !body.brandId.trim()) {
    return NextResponse.json({ error: 'Select a brand before importing.' }, { status: 400 });
  }
  if (!Array.isArray(body.rows) || body.rows.length === 0) {
    return NextResponse.json({ error: 'The workbook contains no mobile rows to import.' }, { status: 400 });
  }
  if (body.rows.length > MAX_MOBILE_IMPORT_ROWS) {
    return NextResponse.json({ error: `Import up to ${MAX_MOBILE_IMPORT_ROWS} mobiles at a time.` }, { status: 400 });
  }

  const brand = await prisma.brand.findUnique({
    where: { id: body.brandId },
    select: { id: true, name: true },
  });
  if (!brand) return NextResponse.json({ error: 'The selected brand no longer exists. Refresh and choose a brand again.' }, { status: 400 });

  const issues: MobileImportIssue[] = [];
  const rows = body.rows.map((row, index) => normalizeRow(row, index, issues)).filter((row): row is ValidatedMobile => row !== null);
  const firstSeenSlug = new Map<string, number>();
  const firstSeenName = new Map<string, number>();
  for (const row of rows) {
    const slugKey = row.slug.toLowerCase();
    const nameKey = row.name.toLocaleLowerCase();
    const duplicateSlugRow = firstSeenSlug.get(slugKey);
    if (duplicateSlugRow) issues.push({ row: row.rowNumber, message: `URL Slug duplicates row ${duplicateSlugRow} in this workbook.` });
    else firstSeenSlug.set(slugKey, row.rowNumber);
    const duplicateNameRow = firstSeenName.get(nameKey);
    if (duplicateNameRow) issues.push({ row: row.rowNumber, message: `Phone Name duplicates row ${duplicateNameRow} in this workbook.` });
    else firstSeenName.set(nameKey, row.rowNumber);
  }

  const slugs = Array.from(new Set(rows.map((row) => row.slug)));
  const existingMobiles = await prisma.mobile.findMany({
    where: {
      OR: [
        { slug: { in: slugs } },
        ...rows.map((row) => ({ name: { equals: row.name, mode: 'insensitive' as const } })),
      ],
    },
    select: { name: true, slug: true, brandId: true, brand: { select: { name: true } } },
  });
  const existingBySlug = new Map(existingMobiles.map((mobile) => [mobile.slug.toLowerCase(), mobile]));
  for (const row of rows) {
    const collision = existingBySlug.get(row.slug.toLowerCase());
    if (collision) {
      issues.push({
        row: row.rowNumber,
        message: collision.brandId === brand.id
          ? `A mobile with this URL Slug already exists in ${brand.name}; existing mobiles are never overwritten by import.`
          : `This URL Slug is already used by ${collision.brand.name}. Choose a different slug.`,
      });
    }
    const nameCollision = existingMobiles.find((mobile) => mobile.name.toLocaleLowerCase() === row.name.toLocaleLowerCase());
    if (nameCollision && (!collision || nameCollision.slug !== collision.slug)) {
      issues.push({
        row: row.rowNumber,
        message: nameCollision.brandId === brand.id
          ? `This phone name already exists in ${brand.name}; existing mobiles are never overwritten by import.`
          : `This phone name already exists under ${nameCollision.brand.name}. Choose a distinct phone name before importing it under ${brand.name}.`,
      });
    }
  }

  const requestedCategorySlugs = Array.from(new Set(rows.flatMap((row) => row.categorySlugs)));
  const categories = requestedCategorySlugs.length
    ? await prisma.category.findMany({
      where: { slug: { in: requestedCategorySlugs } },
      select: { id: true, slug: true },
    })
    : [];
  const knownCategorySlugs = new Set(categories.map((category) => category.slug));
  for (const row of rows) {
    for (const slug of row.categorySlugs) {
      if (!knownCategorySlugs.has(slug)) {
        issues.push({ row: row.rowNumber, message: `Category slug "${slug}" does not exist. Use an existing category slug or leave it blank.` });
      }
    }
  }

  const dryRun = body.dryRun === true;
  if (issues.length) {
    return NextResponse.json({ valid: false, imported: 0, issues }, { status: dryRun ? 200 : 422 });
  }
  if (dryRun) {
    return NextResponse.json({ valid: true, brand: brand.name, count: rows.length, issues: [] });
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.mobile.createMany({
        data: rows.map((row) => ({
          name: row.name,
          slug: row.slug,
          brandId: brand.id,
          price: row.price,
          oldPrice: row.oldPrice,
          description: row.description,
          inStock: row.inStock,
          featured: row.featured,
          isNew: row.isNew,
          mainCamera: row.mainCamera,
          selfieCamera: row.selfieCamera,
          ram: row.ram,
          storage: row.storage,
          display: row.display,
          refreshRate: row.refreshRate,
          battery: row.battery,
          charging: row.charging,
          chipset: row.chipset,
          os: row.os,
          gaming: row.gaming,
          fullSpecs: row.fullSpecs,
          metaTitle: row.metaTitle,
          metaDesc: row.metaDesc,
          ogImage: row.ogImage,
        })),
      });

      const mobiles = await tx.mobile.findMany({
        where: { slug: { in: slugs } },
        select: { id: true, slug: true, name: true, price: true },
      });
      const mobileBySlug = new Map(mobiles.map((mobile) => [mobile.slug, mobile]));
      const getImportedMobile = (slug: string) => {
        const mobile = mobileBySlug.get(slug);
        if (!mobile) throw new Error(`Imported mobile "${slug}" could not be verified.`);
        return mobile;
      };

      await tx.priceHistory.createMany({
        data: rows.map((row) => ({
          mobileId: getImportedMobile(row.slug).id,
          price: row.price,
          note: 'Initial price',
        })),
      });

      const imageData = rows.flatMap((row) => {
        const mobile = getImportedMobile(row.slug);
        return row.imageUrls.map((url, index) => ({
          mobileId: mobile.id,
          url,
          alt: row.name,
          isPrimary: index === 0,
          sortOrder: index,
        }));
      });
      if (imageData.length) await tx.mobileImage.createMany({ data: imageData });

      const categoryIdBySlug = new Map(categories.map((category) => [category.slug, category.id]));
      const categoryLinks = rows.flatMap((row) => {
        const mobile = getImportedMobile(row.slug);
        return row.categorySlugs.map((slug) => ({
          mobileId: mobile.id,
          categoryId: categoryIdBySlug.get(slug)!,
        }));
      });
      if (categoryLinks.length) await tx.mobileCategory.createMany({ data: categoryLinks });
    }, { maxWait: 10000, timeout: 30000 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({
        error: 'A mobile with one of these URL slugs was added while this import was being processed. No rows were imported; validate the workbook again.',
      }, { status: 409 });
    }
    throw error;
  }

  return NextResponse.json({ imported: rows.length, brand: brand.name }, { status: 201 });
}
