import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { PRICE_RANGES } from '@/lib/shop-filters';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.themobile.sbs').replace(/\/+$/, '');
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/search`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/compare`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${siteUrl}/blog`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.4 },
  ];
  const priceRangePages: MetadataRoute.Sitemap = PRICE_RANGES.map((range) => ({
    url: `${siteUrl}/category/${range.slug}`,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const [mobiles, brands, categories, posts] = await Promise.all([
    prisma.mobile.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.brand.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const pages = [
    ...staticPages,
    ...priceRangePages,
    ...mobiles.map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/mobile/${slug}`,
      lastModified: updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...brands.map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/brand/${slug}`,
      lastModified: updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...categories.filter(({ slug }) => slug !== '10k-20k').map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/category/${slug}`,
      lastModified: updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...posts.map(({ slug, updatedAt }) => ({
      url: `${siteUrl}/blog/${slug}`,
      lastModified: updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  return Array.from(new Map(pages.map((page) => [page.url, page])).values());
}
