import React from 'react';
import { notFound } from 'next/navigation';
import { generateDynamicSEO } from '@/core/seo/metadata';
import { getPageBySlug } from '@/core/queries/pages';

export async function generateMetadata() {
  return await generateDynamicSEO('sobre-nosotros');
}

export default async function Page() {
  const pageData = await getPageBySlug('sobre-nosotros');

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
