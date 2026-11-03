import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await prisma.blogPost.findUnique({
    where: { slug: params.slug, published: true },
  }).catch(() => null);

  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.metaTitle || `${post.title} | MobiStore Blog`,
    description: post.metaDesc || post.excerpt || '',
    openGraph: {
      title: post.metaTitle || post.title,
      description: post.metaDesc || post.excerpt || '',
      images: post.coverImage ? [post.coverImage] : [],
    },
    other: {
      'script:ld+json': JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        image: post.coverImage,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: { '@type': 'Organization', name: 'MobiStore Pakistan' },
        publisher: {
          '@type': 'Organization',
          name: 'MobiStore Pakistan',
          logo: { '@type': 'ImageObject', url: `${process.env.NEXT_PUBLIC_SITE_URL}/logo.png` },
        },
      }),
    },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await prisma.blogPost
    .findUnique({ where: { slug: params.slug, published: true } })
    .catch(() => null);

  if (!post) notFound();

  // Related posts
  const related = await prisma.blogPost.findMany({
    where: { published: true, id: { not: post.id } },
    take: 3,
    orderBy: { publishedAt: 'desc' },
  }).catch(() => []);

  return (
    <div style={{ padding: '40px 0' }}>
      {/* Breadcrumb */}
      <div className="container" style={{ marginBottom: 24 }}>
        <nav style={{ fontSize: '0.82rem', color: 'var(--text-2)', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: 'var(--primary)' }}>Home</Link>
          <span>/</span>
          <Link href="/blog" style={{ color: 'var(--primary)' }}>Blog</Link>
          <span>/</span>
          <span>{post.title}</span>
        </nav>
      </div>

      {/* Cover image */}
      {post.coverImage && (
        <div style={{ position: 'relative', height: 'min(420px, 60vw)', marginBottom: 40, overflow: 'hidden' }}>
          <Image src={post.coverImage} alt={post.title} fill style={{ objectFit: 'cover' }} priority />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5) 100%)' }} />
        </div>
      )}

      {/* Article content */}
      <div className="container">
        <div style={{ maxWidth: 780, margin: '0 auto' }}>
          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    background: 'rgba(0,119,255,0.12)',
                    color: 'var(--primary)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '3px 10px',
                    borderRadius: 20,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 900, lineHeight: 1.25, marginBottom: 16 }}>
            {post.title}
          </h1>

          {post.excerpt && (
            <p style={{ fontSize: '1.1rem', color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>
              {post.excerpt}
            </p>
          )}

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid var(--border)', color: 'var(--text-2)', fontSize: '0.85rem', flexWrap: 'wrap' }}>
            <span>
              🖊 MobiStore Editorial Team
            </span>
            {post.publishedAt && (
              <span>
                📅 {new Date(post.publishedAt).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            )}
          </div>

          {/* Blog content rendered as HTML */}
          <div
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: post.content }}
            style={{
              lineHeight: 1.85,
              fontSize: '1rem',
              color: 'var(--text)',
            }}
          />

          {/* Share section */}
          <div
            style={{
              marginTop: 40,
              padding: 24,
              background: 'var(--surface-2)',
              borderRadius: 'var(--r-lg)',
              textAlign: 'center',
            }}
          >
            <p style={{ fontWeight: 700, marginBottom: 12 }}>Found this helpful? Share it!</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(post.title + ' ' + process.env.NEXT_PUBLIC_SITE_URL + '/blog/' + post.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ color: '#25D366', borderColor: '#25D366' }}
              >
                📱 WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(process.env.NEXT_PUBLIC_SITE_URL + '/blog/' + post.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(process.env.NEXT_PUBLIC_SITE_URL + '/blog/' + post.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Twitter/X
              </a>
            </div>
          </div>
        </div>

        {/* Related posts */}
        {related.length > 0 && (
          <div style={{ marginTop: 60 }}>
            <h2 className="section-title" style={{ marginBottom: 24 }}>Related Articles</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
              {related.map((r) => (
                <Link key={r.id} href={`/blog/${r.slug}`} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
                    {r.coverImage ? (
                      <div style={{ position: 'relative', height: 160 }}>
                        <Image src={r.coverImage} alt={r.title} fill style={{ objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div style={{ height: 160, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>📱</div>
                    )}
                    <div style={{ padding: 16 }}>
                      <h3 style={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.4 }}>{r.title}</h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
