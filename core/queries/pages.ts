import { cache } from 'react';
import { prisma } from '@/core/utils/db';

/**
 * Función centralizada y cacheada para extraer la información de una página por su slug.
 * Al usar React.cache(), Next.js memoiza la promesa por request, evitando
 * consultas duplicadas si se llama en generateMetadata y en el componente Page.
 * 
 * NOTA: No atrapamos errores de DB aquí para que burbujeen como error 500 nativo de Next.
 */
export const getPageBySlug = cache(async (slug: string) => {
  return await prisma.pages.findUnique({
    where: { slug },
    include: { seo: true },
  });
});
