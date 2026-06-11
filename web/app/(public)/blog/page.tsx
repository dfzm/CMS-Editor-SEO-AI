import { prisma } from '@/core/utils/db';
import Link from 'next/link';

// Optional: you can add revalidation for ISR
export const revalidate = 60; // revalidate every minute

export const metadata = {
  title: 'Blog Corporativo | Últimas Noticias',
  description: 'Explora nuestro blog para enterarte de las últimas novedades.',
};

export default function BlogListing() {
  return (
    <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '4rem 1rem' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', textAlign: 'center' }}>Nuestro Blog</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '3rem' }}>
        Descubre las últimas novedades, artículos y noticias.
      </p>

      {/* We fetch data inside a Server Component wrapper or directly here */}
      <BlogListFetcher />
    </main>
  );
}

async function BlogListFetcher() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    include: {
      author: { select: { name: true } }
    }
  });

  if (posts.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', background: '#f9fafb', borderRadius: '8px' }}>
        <p style={{ color: '#6b7280' }}>No hay posts publicados aún.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
      {posts.map(post => (
        <article key={post.id} style={{ 
          display: 'flex', flexDirection: 'column', 
          border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden',
          background: '#fff', transition: 'box-shadow 0.2s'
        }}>
          {post.featuredImage && (
            <div style={{ width: '100%', height: '200px', background: '#f3f4f6', overflow: 'hidden' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={post.featuredImage} 
                alt={post.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          )}
          
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
            <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>
              <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none', color: '#111827' }}>
                {post.title}
              </Link>
            </h2>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
              {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ''} · {post.author?.name}
            </div>
            
            {post.excerpt && (
              <p style={{ color: '#4b5563', fontSize: '1rem', lineHeight: 1.5, marginBottom: '1.5rem', flex: 1 }}>
                {post.excerpt}
              </p>
            )}
            
            <div style={{ marginTop: 'auto' }}>
              <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>
                Leer más &rarr;
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
