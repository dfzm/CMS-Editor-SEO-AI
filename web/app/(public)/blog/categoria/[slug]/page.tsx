import { prisma } from '@/core/utils/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const revalidate = 60; // revalidate every minute

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  
  if (!category) return {};

  return {
    title: `${category.name} | Blog`,
    description: `Artículos y noticias sobre ${category.name}.`,
  };
}

export default async function CategoryListing({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const category = await prisma.category.findUnique({ 
    where: { slug } 
  });

  if (!category) {
    notFound();
  }

  return (
    <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '4rem 1rem' }}>
      <div style={{ marginBottom: '3rem' }}>
        <Link href="/blog" style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.875rem' }}>
          &larr; Volver al Blog
        </Link>
        <h1 style={{ fontSize: '2.5rem', margin: '1rem 0 0.5rem 0' }}>Categoría: {category.name}</h1>
        <p style={{ color: '#666' }}>
          Explorando artículos relacionados con {category.name.toLowerCase()}.
        </p>
      </div>

      <CategoryPostsFetcher categoryId={category.id} />
    </main>
  );
}

async function CategoryPostsFetcher({ categoryId }: { categoryId: string }) {
  const posts = await prisma.post.findMany({
    where: { 
      published: true,
      categoryId
    },
    orderBy: { publishedAt: 'desc' },
    include: {
      author: { select: { name: true } }
    }
  });

  if (posts.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', background: '#f9fafb', borderRadius: '8px' }}>
        <p style={{ color: '#6b7280' }}>No hay posts publicados en esta categoría aún.</p>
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
