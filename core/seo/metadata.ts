import type { Metadata } from 'next';
import { getPageBySlug } from '@/core/queries/pages';

/**
 * Función centralizada para generar metadata dinámica para el SEO.
 * Consulta la base de datos (Prisma) por slug y aplica fallbacks inteligentes.
 * Si la base de datos falla, el error burbuja hacia arriba (Next 500).
 *
 * @param slug El slug de la página solicitada
 * @returns Metadata estructurada y tipada compatible con Next.js
 */
export async function generateDynamicSEO(slug: string): Promise<Metadata> {
  const pageData = await getPageBySlug(slug);

  if (!pageData) {
    // El slug genuinamente no existe (404 real). 
    // Devolvemos noIndex como medida extra de seguridad para SEO, 
    // aunque el componente Page() será el encargado final de arrojar notFound()
    return {
      title: 'Página no encontrada',
      robots: { index: false, follow: false },
    };
  }

  const seo = pageData.seo;
  const baseTitle = pageData.title;

  // Fallbacks inteligentes
  const finalTitle = seo?.metaTitle || baseTitle;
  const finalDescription = seo?.metaDescription || null;
  const finalOgTitle = seo?.ogTitle || finalTitle;
  const finalOgDescription = seo?.ogDescription || finalDescription;

  const metadata: Metadata = {
    title: finalTitle,
    openGraph: {
      title: finalOgTitle,
      type: 'website',
    },
    robots: {
      index: seo ? !seo.noIndex : true,
      follow: seo ? !seo.noIndex : true,
    },
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  };

  // Asignar condicionalmente la descripción en OpenGraph y metadata raíz
  if (finalDescription) {
    metadata.description = finalDescription;
    // @ts-ignore
    metadata.openGraph.description = finalOgDescription;
  }

  // Agregar canonical solo si existe explícitamente y no está vacío
  if (seo?.canonical && seo.canonical.trim() !== '') {
    metadata.alternates = {
      canonical: seo.canonical,
    };
  }

  return metadata;
}
