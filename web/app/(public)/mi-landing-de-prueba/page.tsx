import React from 'react';
import { notFound } from 'next/navigation';
import { generateDynamicSEO } from '@/core/seo/metadata';
import { getPageBySlug } from '@/core/queries/pages';

export async function generateMetadata() {
  return await generateDynamicSEO('mi-landing-de-prueba');
}

export default async function Page() {
  // Obtenemos los datos. Si la DB falla, tirará un error 500 (deseado).
  const pageData = await getPageBySlug('mi-landing-de-prueba');

  // Si no hay error de DB, pero retorna null, el slug no existe (404 real).
  if (!pageData) {
    notFound();
  }

  return (
    <main style={{ padding: '2rem' }}>
      <h1>{pageData.title}</h1>
      <p>Contenido base generado automáticamente por el CLI del CMS.</p>
    </main>
  );
}
