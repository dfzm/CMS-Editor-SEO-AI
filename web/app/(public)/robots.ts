import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/cms/'], // Bloquea explícitamente el rastreo del directorio /cms/ y sus subrutas
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
