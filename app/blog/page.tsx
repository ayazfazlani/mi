import { Metadata } from 'next';
import type { BlogPost } from '@prisma/client';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Mobile Phone Blog Pakistan | Tips, Reviews & News - MobiStore',
  description: 'Read the latest mobile phone reviews, tips, tech news, and buying guides for Pakistan market. Expert insights on smartphones.',
  openGraph: {
    title: 'Mobile Phone Blog Pakistan | MobiStore',
    description: 'Latest mobile phone reviews, tips, and news for Pakistan.',
  },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const page = parseInt(searchParams.page || '1');
  const limit = 9;

  let posts: BlogPost[] = [];
  let total = 0;
  try {
    const result = await Promise.all([
      prisma.blogPost.findMany({
        where: { published: true },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count({ where: { published: true } }),
    ]);
    posts = result[0];
    total = result[1];
  } catch {}


  const pages = Math.ceil(total / limit);
  const [featured, ...rest] = posts;

  return (
    <div className="container" style={{ padding: '40px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <p style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
          Our Blog
        </p>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 12 }}>
          Mobile Tech News & Reviews
        </h1>
        <p style={{ color: 'var(--text-2)', maxWidth: 560, margin: '0 auto', lineHeight: 1.7 }}>
          Expert reviews, buying guides, and the latest mobile news for Pakistan
        </p>
      </div>

      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-2)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📝</div>
          <h2 style={{ fontWeight: 700, marginBottom: 8 }}>No posts yet</h2>
          <p>Check back soon for mobile reviews and news!</p>
        </div>
      ) : (
        <>
          {/* Featured post */}
          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              style={{ textDecoration: 'none', display: 'block', marginBottom: 40 }}
            >
              <div
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  overflow: 'hidden',
                  padding: 0,
                  transition: 'var(--transition)',
                }}
              >
                {featured.coverImage ? (
                  <div style={{ position: 'relative', minHeight: 280 }}>
                    <Image
                      src={featured.coverImage}
                      alt={featured.title}
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      minHeight: 280,
                      background: 'var(--grad-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem',
                    }}
                  >
                    📱
                  </div>
                )}
                <div style={{ padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <span
                    style={{
                      background: 'var(--grad-primary)',
                      color: 'white',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: 20,
                      display: 'inline-block',
                      width: 'fit-content',
                      marginBottom: 12,
                    }}
                  >
                    Featured
                  </span>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 12, lineHeight: 1.3 }}>
                    {featured.title}
                  </h2>
                  {featured.excerpt && (
                    <p style={{ color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 16, fontSize: '0.9rem' }}>
                      {featured.excerpt}
                    </p>
                  )}
                  {featured.publishedAt && (
                    <p style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>
                      {new Date(featured.publishedAt).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  )}
                  <span
                    className="btn btn-primary"
                    style={{ width: 'fit-content', marginTop: 16 }}
                  >
                    Read Article →
                  </span>
                </div>
              </div>
            </Link>
          )}

          {/* Rest of posts grid */}
          {rest.length > 0 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: 24,
                marginBottom: 40,
              }}
            >
              {rest.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                  <div
                    className="card"
                    style={{ overflow: 'hidden', padding: 0, height: '100%', display: 'flex', flexDirection: 'column' }}
                  >
                    {post.coverImage ? (
                      <div style={{ position: 'relative', height: 200 }}>
                        <Image src={post.coverImage} alt={post.title} fill style={{ objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div
                        style={{
                          height: 200,
                          background: 'var(--grad-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '3rem',
                        }}
                      >
                        📱
                      </div>
                    )}
                    <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      {post.tags && post.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                          {post.tags.slice(0, 2).map((tag: string) => (
                            <span
                              key={tag}
                              style={{
                                background: 'rgba(0,119,255,0.1)',
                                color: 'var(--primary)',
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                padding: '2px 8px',
                                borderRadius: 10,
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 8, lineHeight: 1.4, flex: 1 }}>
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p
                          style={{
                            color: 'var(--text-2)',
                            fontSize: '0.82rem',
                            lineHeight: 1.6,
                            marginBottom: 12,
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {post.excerpt}
                        </p>
                      )}
                      {post.publishedAt && (
                        <p style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>
                          {new Date(post.publishedAt).toLocaleDateString('en-PK', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
              {page > 1 && (
                <Link href={`/blog?page=${page - 1}`} className="btn btn-outline btn-sm">
                  ← Previous
                </Link>
              )}
              <span style={{ padding: '8px 16px', background: 'var(--surface)', borderRadius: 'var(--r)', fontSize: '0.875rem' }}>
                Page {page} of {pages}
              </span>
              {page < pages && (
                <Link href={`/blog?page=${page + 1}`} className="btn btn-outline btn-sm">
                  Next →
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
