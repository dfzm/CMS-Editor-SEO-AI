import { MetadataRoute } from 'next';
import { prisma } from '@/core/utils/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const allPages = await prisma.pages.findMany({
    include: {
      seo: true,
    },
  });

  const pagesRoutes: MetadataRoute.Sitemap = allPages
    .filter((page) => {
      // Regla de negocio estricta: Filtrar y EXCLUIR del sitemap cualquier página cuyo registro
      // en la tabla seo tenga el valor noIndex: true.
      if (page.seo && page.seo.noIndex === true) {
        return false;
      }
      return true;
    })
    .map((page) => {
      // Construye las URLs dinámicamente usando el slug
      const routeSlug = page.slug === 'home' ? '' : `/${page.slug}`;

      return {
        url: `${baseUrl}${routeSlug}`,
        lastModified: page.updatedAt,
        changeFrequency: 'weekly',
        priority: page.slug === 'home' ? 1.0 : 0.8,
      };
    });

  const allPosts = await prisma.post.findMany({
    where: { published: true },
    include: { seo: true }
  });

  const postsRoutes: MetadataRoute.Sitemap = allPosts
    .filter((post) => !(post.seo && post.seo.noIndex === true))
    .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  return [...pagesRoutes, ...postsRoutes];
}
