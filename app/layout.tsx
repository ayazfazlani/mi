import type { Metadata } from 'next';
import '../styles/globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StoreChrome } from '@/components/layout/StoreChrome';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { Toaster } from 'react-hot-toast';
import { Providers } from './providers';
import { prisma } from '@/lib/prisma';
import type { Brand } from '@prisma/client';

export async function generateMetadata(): Promise<Metadata> {
  let siteName = 'MobiStore Pakistan';
  let siteDesc = 'Browse latest mobile phones with prices, specs & reviews in Pakistan';
  try {
    const [nameRow, descRow] = await Promise.all([
      prisma.seoSetting.findUnique({ where: { key: 'site_name' } }),
      prisma.seoSetting.findUnique({ where: { key: 'site_description' } }),
    ]);
    if (nameRow) siteName = nameRow.value;
    if (descRow) siteDesc = descRow.value;
  } catch {}

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
    title: { default: siteName, template: `%s | ${siteName}` },
    description: siteDesc,
    keywords: ['mobile phones Pakistan', 'mobile price Pakistan', 'smartphone price', 'buy mobile online Pakistan'],
    authors: [{ name: siteName }],
    openGraph: {
      type: 'website',
      locale: 'en_PK',
      siteName,
    },
    twitter: { card: 'summary_large_image' },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let brands: Brand[] = [];
  let siteName = 'MobiStore';
  try {
    brands = await prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, take: 12 });
    const nameRow = await prisma.seoSetting.findUnique({ where: { key: 'site_name' } });
    if (nameRow) siteName = nameRow.value;
  } catch {}

  return (
    <html lang="en">
      <body>
        <Providers>
          <StoreChrome
            header={<Header />}
            footer={<Footer siteName={siteName} />}
            whatsapp={<WhatsAppButton />}
          >
            {children}
          </StoreChrome>
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        </Providers>
      </body>
    </html>
  );
}
