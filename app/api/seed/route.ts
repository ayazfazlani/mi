import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST() {
  // Seed brands
  const brandsData = [
    { name: 'Samsung', slug: 'samsung', sortOrder: 1, featured: true },
    { name: 'Apple', slug: 'apple', sortOrder: 2, featured: true },
    { name: 'Vivo', slug: 'vivo', sortOrder: 3, featured: true },
    { name: 'Realme', slug: 'realme', sortOrder: 4, featured: true },
    { name: 'Infinix', slug: 'infinix', sortOrder: 5, featured: true },
    { name: 'Xiaomi', slug: 'xiaomi', sortOrder: 6, featured: true },
    { name: 'Tecno', slug: 'tecno', sortOrder: 7, featured: true },
    { name: 'Oppo', slug: 'oppo', sortOrder: 8, featured: true },
    { name: 'OnePlus', slug: 'oneplus', sortOrder: 9, featured: false },
    { name: 'Nokia', slug: 'nokia', sortOrder: 10, featured: false },
    { name: 'Google', slug: 'google', sortOrder: 11, featured: false },
    { name: 'Huawei', slug: 'huawei', sortOrder: 12, featured: false },
  ];

  for (const brand of brandsData) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: brand,
      create: brand,
    });
  }

  // Seed categories
  const categoriesData = [
    { name: '10K - 20K', slug: '10k-20k', type: 'PRICE_RANGE' as const, minPrice: 10000, maxPrice: 20000, sortOrder: 1 },
    { name: '20K - 30K', slug: '20k-30k', type: 'PRICE_RANGE' as const, minPrice: 20000, maxPrice: 30000, sortOrder: 2 },
    { name: '30K - 50K', slug: '30k-50k', type: 'PRICE_RANGE' as const, minPrice: 30000, maxPrice: 50000, sortOrder: 3 },
    { name: '50K - 80K', slug: '50k-80k', type: 'PRICE_RANGE' as const, minPrice: 50000, maxPrice: 80000, sortOrder: 4 },
    { name: '80K - 1 Lac', slug: '80k-100k', type: 'PRICE_RANGE' as const, minPrice: 80000, maxPrice: 100000, sortOrder: 5 },
    { name: '1 Lac - 1.5 Lac', slug: '100k-150k', type: 'PRICE_RANGE' as const, minPrice: 100000, maxPrice: 150000, sortOrder: 6 },
    { name: '1.5L - 2 Lac', slug: '150k-200k', type: 'PRICE_RANGE' as const, minPrice: 150000, maxPrice: 200000, sortOrder: 7 },
    { name: '2L - 5 Lac', slug: '200k-500k', type: 'PRICE_RANGE' as const, minPrice: 200000, maxPrice: 500000, sortOrder: 8 },
    { name: 'Keypad Mobile', slug: 'keypad', type: 'TYPE' as const, sortOrder: 9 },
  ];

  for (const cat of categoriesData) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  // Seed admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@mobistore.pk' },
    update: {},
    create: {
      email: 'admin@mobistore.pk',
      hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  });

  // Seed sample mobiles
  const samsungBrand = await prisma.brand.findUnique({ where: { slug: 'samsung' } });
  const appleBrand = await prisma.brand.findUnique({ where: { slug: 'apple' } });
  const vivoBrand = await prisma.brand.findUnique({ where: { slug: 'vivo' } });
  const realmeBrand = await prisma.brand.findUnique({ where: { slug: 'realme' } });
  const infinixBrand = await prisma.brand.findUnique({ where: { slug: 'infinix' } });

  const sampleMobiles = [
    {
      name: 'Samsung Galaxy S24 Ultra', slug: 'samsung-galaxy-s24-ultra', brandId: samsungBrand!.id,
      price: 299999, oldPrice: 339999, featured: true, isNew: true, inStock: true,
      mainCamera: '200MP', selfieCamera: '12MP', ram: '12GB', storage: '256GB',
      display: '6.8" Dynamic AMOLED 2X', refreshRate: '120Hz', battery: '5000mAh',
      charging: '45W Fast Charging', chipset: 'Snapdragon 8 Gen 3', os: 'Android 14',
      metaTitle: 'Samsung Galaxy S24 Ultra Price in Pakistan - Specs & Review',
      metaDesc: 'Samsung Galaxy S24 Ultra price in Pakistan. 200MP AI camera, Snapdragon 8 Gen 3, titanium frame. Find best price & compare.',
    },
    {
      name: 'iPhone 15 Pro Max', slug: 'iphone-15-pro-max', brandId: appleBrand!.id,
      price: 389999, oldPrice: 419999, featured: true, isNew: true, inStock: true,
      mainCamera: '48MP', selfieCamera: '12MP', ram: '8GB', storage: '256GB',
      display: '6.7" Super Retina XDR', refreshRate: '120Hz', battery: '4422mAh',
      charging: '27W Fast Charging', chipset: 'Apple A17 Pro', os: 'iOS 17',
      metaTitle: 'iPhone 15 Pro Max Price in Pakistan - Specs & Review',
      metaDesc: 'iPhone 15 Pro Max price in Pakistan. A17 Pro chip, titanium design, 48MP main camera. Compare prices & buy.',
    },
    {
      name: 'Vivo V30 Pro', slug: 'vivo-v30-pro', brandId: vivoBrand!.id,
      price: 89999, oldPrice: null, featured: true, isNew: true, inStock: true,
      mainCamera: '50MP', selfieCamera: '50MP', ram: '12GB', storage: '256GB',
      display: '6.78" AMOLED', refreshRate: '120Hz', battery: '5000mAh',
      charging: '80W Flash Charge', chipset: 'Snapdragon 7 Gen 3', os: 'Android 14',
      metaTitle: 'Vivo V30 Pro Price in Pakistan - Specs & Review',
      metaDesc: 'Vivo V30 Pro price in Pakistan 2024. 50MP front camera, 80W charging. Check specs & compare.',
    },
    {
      name: 'Realme 12 Pro Plus', slug: 'realme-12-pro-plus', brandId: realmeBrand!.id,
      price: 74999, oldPrice: 82999, featured: false, isNew: true, inStock: true,
      mainCamera: '50MP', selfieCamera: '32MP', ram: '12GB', storage: '256GB',
      display: '6.7" AMOLED Curved', refreshRate: '120Hz', battery: '5000mAh',
      charging: '67W SuperVOOC', chipset: 'Snapdragon 7s Gen 2', os: 'Android 14',
      metaTitle: 'Realme 12 Pro Plus Price in Pakistan',
      metaDesc: 'Realme 12 Pro Plus price in Pakistan. 50MP periscope zoom camera, curved AMOLED display.',
    },
    {
      name: 'Infinix Hot 40 Pro', slug: 'infinix-hot-40-pro', brandId: infinixBrand!.id,
      price: 39999, oldPrice: 44999, featured: false, isNew: true, inStock: true,
      mainCamera: '108MP', selfieCamera: '32MP', ram: '8GB', storage: '128GB',
      display: '6.78" IPS LCD', refreshRate: '90Hz', battery: '5000mAh',
      charging: '45W Fast Charge', chipset: 'Helio G99 Ultimate', os: 'Android 14',
      metaTitle: 'Infinix Hot 40 Pro Price in Pakistan',
      metaDesc: 'Infinix Hot 40 Pro price in Pakistan. 108MP camera, Helio G99 Ultimate, 45W fast charging.',
    },
    {
      name: 'Samsung Galaxy A55 5G', slug: 'samsung-galaxy-a55-5g', brandId: samsungBrand!.id,
      price: 109999, oldPrice: 119999, featured: false, isNew: true, inStock: true,
      mainCamera: '50MP', selfieCamera: '32MP', ram: '8GB', storage: '128GB',
      display: '6.6" Super AMOLED', refreshRate: '120Hz', battery: '5000mAh',
      charging: '25W Fast Charging', chipset: 'Exynos 1480', os: 'Android 14',
      metaTitle: 'Samsung Galaxy A55 5G Price in Pakistan',
      metaDesc: 'Samsung Galaxy A55 5G price in Pakistan. Exynos 1480 5G chip, 50MP OIS camera.',
    },
  ];

  for (const m of sampleMobiles) {
    const existing = await prisma.mobile.findUnique({ where: { slug: m.slug } });
    if (!existing) {
      const created = await prisma.mobile.create({ data: m });
      await prisma.priceHistory.create({
        data: { mobileId: created.id, price: m.price, note: 'Initial price' },
      });
    }
  }

  // Seed SEO settings
  await prisma.seoSetting.upsert({
    where: { key: 'site_name' },
    update: { value: 'MobiStore Pakistan' },
    create: { key: 'site_name', value: 'MobiStore Pakistan' },
  });
  await prisma.seoSetting.upsert({
    where: { key: 'whatsapp_number' },
    update: { value: '+923001234567' },
    create: { key: 'whatsapp_number', value: '+923001234567' },
  });
  await prisma.seoSetting.upsert({
    where: { key: 'home_description' },
    update: { value: 'Find the latest mobile phones with prices, specs, reviews and price history in Pakistan. Compare phones and get best deals.' },
    create: { key: 'home_description', value: 'Find the latest mobile phones with prices, specs, reviews and price history in Pakistan. Compare phones and get best deals.' },
  });

  return NextResponse.json({ success: true, message: 'Database seeded successfully! Admin: admin@mobistore.pk / admin123' });
}
