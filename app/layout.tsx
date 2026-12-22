import type { Metadata } from 'next';
import '../styles/globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StoreChrome } from '@/components/layout/StoreChrome';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { Toaster } from 'react-hot-toast';
import { Providers } from './providers';
import { prisma } from '@/lib/prisma';

export async function generateMetadata(): Promise<Metadata> {
  let siteName = 'The Mobile Pakistan';
  let siteDesc = 'Browse latest mobile phones with prices, specs & reviews in Pakistan';
  let googleVerification = '';
  try {
    const settings = await prisma.seoSetting.findMany({
      where: { key: { in: ['site_name', 'home_description', 'gsc_verification'] } },
      select: { key: true, value: true },
    });
    const values = Object.fromEntries(settings.map(({ key, value }) => [key, value]));
    siteName = values.site_name || siteName;
    siteDesc = values.home_description || siteDesc;
    googleVerification = values.gsc_verification || '';
  } catch (error) {
    console.error('Unable to load global SEO metadata:', error);
  }

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.themobile.sbs'),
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
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let siteName = 'The Mobile';
  let schemaSettings: Record<string, string> = {};
  try {
    const settings = await prisma.seoSetting.findMany({
      where: { key: { in: ['site_name', 'organization_email', 'organization_phone', 'organization_city', 'fb_url', 'instagram_url', 'twitter_url'] } },
      select: { key: true, value: true },
    });
    schemaSettings = Object.fromEntries(settings.map(({ key, value }) => [key, value]));
    siteName = schemaSettings.site_name || siteName;
  } catch (error) {
    console.error('Unable to load site schema settings:', error);
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.themobile.sbs').replace(/\/+$/, '');
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: siteName,
        url: siteUrl,
        ...(schemaSettings.organization_email ? { email: schemaSettings.organization_email } : {}),
        ...(schemaSettings.organization_phone ? { telephone: schemaSettings.organization_phone } : {}),
        ...(schemaSettings.organization_city ? {
          address: {
            '@type': 'PostalAddress',
            addressLocality: schemaSettings.organization_city,
            addressCountry: 'PK',
          },
        } : {}),
        sameAs: [schemaSettings.fb_url, schemaSettings.instagram_url, schemaSettings.twitter_url].filter(Boolean),
        ...(schemaSettings.organization_phone || schemaSettings.organization_email ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            areaServed: 'PK',
            ...(schemaSettings.organization_phone ? { telephone: schemaSettings.organization_phone } : {}),
            ...(schemaSettings.organization_email ? { email: schemaSettings.organization_email } : {}),
          },
        } : {}),
      },
      {
        '@type': 'WebSite',
        name: siteName,
        url: siteUrl,
        inLanguage: 'en-PK',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang="en">
      <body>
        <Providers>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }}
          />
          <StoreChrome
            header={<Header />}
            footer={<Footer siteName={siteName} socialLinks={{
              facebook: schemaSettings.fb_url,
              instagram: schemaSettings.instagram_url,
              twitter: schemaSettings.twitter_url,
            }} />}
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
