import { prisma } from '@/core/utils/db';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getSession } from '@/cms/auth/session';

// Optional revalidation
export const revalidate = 60;

type Params = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { seo: true }
  });

  const session = await getSession();

  if (!post || (!post.published && !session)) return {};

  const seo = post.seo;

  return {
    title: seo?.metaTitle || post.title,
    description: seo?.metaDescription || post.excerpt || '',
    alternates: {
      canonical: seo?.canonical || `${process.env.NEXT_PUBLIC_SITE_URL || ''}/blog/${post.slug}`,
    },
    openGraph: {
      title: seo?.ogTitle || seo?.metaTitle || post.title,
      description: seo?.ogDescription || seo?.metaDescription || post.excerpt || '',
      images: post.featuredImage ? [{ url: post.featuredImage }] : [],
    },
    robots: {
      index: !seo?.noIndex,
      follow: !seo?.noIndex,
    }
  };
}

export default async function SinglePost({ params }: Params) {
  const { slug } = await params;
  
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true }
  });

  const session = await getSession();

  if (!post || (!post.published && !session)) {
    notFound();
  }

  return (
    <main style={{ maxWidth: '800px', margin: '0 auto', padding: '4rem 1rem' }}>
      
      {!post.published && (
        <div style={{ background: '#fef3c7', color: '#92400e', padding: '0.75rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'center', fontWeight: 'bold' }}>
          ⚠️ PREVISUALIZACIÓN DE BORRADOR
        </div>
      )}
      
      {/* Header */}
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem', lineHeight: 1.2 }}>
          {post.title}
        </h1>
        <div style={{ color: '#6b7280', fontSize: '1rem' }}>
          By <span style={{ fontWeight: 500, color: '#374151' }}>{post.author?.name || 'Autor'}</span>
          {' · '}
          {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('es-ES', { 
            year: 'numeric', month: 'long', day: 'numeric' 
          }) : ''}
        </div>
      </header>

      {/* Featured Image */}
      {post.featuredImage && (
        <div style={{ width: '100%', marginBottom: '3rem', borderRadius: '12px', overflow: 'hidden' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={post.featuredImage} 
            alt={post.title} 
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      )}

      {/* Excerpt */}
      {post.excerpt && (
        <div style={{ 
          fontSize: '1.25rem', color: '#4b5563', fontStyle: 'italic', 
          marginBottom: '2rem', paddingLeft: '1rem', borderLeft: '4px solid #d1d5db' 
        }}>
          {post.excerpt}
        </div>
      )}

      {/* Markdown Content */}
      <article style={{ lineHeight: 1.8, fontSize: '1.125rem', color: '#1f2937' }}>
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({node, ...props}) => <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginTop: '2.5rem', marginBottom: '1rem' }} {...props} />,
            h2: ({node, ...props}) => <h2 style={{ fontSize: '2rem', fontWeight: 600, marginTop: '2rem', marginBottom: '1rem' }} {...props} />,
            h3: ({node, ...props}) => <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '1.5rem', marginBottom: '0.75rem' }} {...props} />,
            p: ({node, ...props}) => <p style={{ marginBottom: '1.5rem' }} {...props} />,
            ul: ({node, ...props}) => <ul style={{ marginBottom: '1.5rem', paddingLeft: '2rem', listStyleType: 'disc' }} {...props} />,
            ol: ({node, ...props}) => <ol style={{ marginBottom: '1.5rem', paddingLeft: '2rem', listStyleType: 'decimal' }} {...props} />,
            li: ({node, ...props}) => <li style={{ marginBottom: '0.5rem' }} {...props} />,
            a: ({node, ...props}) => <a style={{ color: '#2563eb', textDecoration: 'underline' }} {...props} />,
            blockquote: ({node, ...props}) => <blockquote style={{ borderLeft: '4px solid #e5e7eb', paddingLeft: '1rem', color: '#6b7280', fontStyle: 'italic', margin: '0 0 1.5rem 0' }} {...props} />,
            img: ({node, ...props}) => <img style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px', margin: '2rem 0' }} alt={props.alt || ''} {...props} />,
            code: ({node, inline, ...props}: any) => 
              inline ? 
                <code style={{ background: '#f3f4f6', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.9em', fontFamily: 'monospace' }} {...props} /> :
                <pre style={{ background: '#1f2937', color: '#f3f4f6', padding: '1rem', borderRadius: '8px', overflowX: 'auto', marginBottom: '1.5rem' }}>
                  <code style={{ fontFamily: 'monospace', fontSize: '0.9em' }} {...props} />
                </pre>
          }}
        >
          {post.content}
        </ReactMarkdown>
      </article>

    </main>
  );
}
