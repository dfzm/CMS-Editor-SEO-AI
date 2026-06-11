import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

console.log('Inicializando proceso de creación de página...');
const prisma = new PrismaClient();

// Utility para normalizar slugs
function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-');     // Replace multiple - with single -
}

// Boilerplate para páginas STANDARD (sin content blocks)
function getStandardBoilerplate(slug: string) {
  return `import React from 'react';
import { notFound } from 'next/navigation';
import { generateDynamicSEO } from '@/core/seo/metadata';
import { getPageBySlug } from '@/core/queries/pages';

export async function generateMetadata() {
  return await generateDynamicSEO('${slug}');
}

export default async function Page() {
  // Obtenemos los datos. Si la DB falla, tirará un error 500 (deseado).
  const pageData = await getPageBySlug('${slug}');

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
`;
}

// Boilerplate para páginas LANDING (con content blocks tipados)
function getLandingBoilerplate(slug: string) {
  return `import React from 'react';
import { notFound } from 'next/navigation';
import { generateDynamicSEO } from '@/core/seo/metadata';
import { getPageBySlug } from '@/core/queries/pages';
import type { ContentBlock } from '@/core/types/content-blocks';

export async function generateMetadata() {
  return await generateDynamicSEO('${slug}');
}

export default async function Page() {
  // Obtenemos los datos. Si la DB falla, tirará un error 500 (deseado).
  const pageData = await getPageBySlug('${slug}');

  // Si no hay error de DB, pero retorna null, el slug no existe (404 real).
  if (!pageData) {
    notFound();
  }

  // contentBlocks viene como Prisma.JsonValue — casteamos al tipo controlado.
  // El desarrollador decide cómo y dónde renderizar cada bloque.
  const blocks = pageData.contentBlocks as ContentBlock[] | null;

  return (
    <main style={{ padding: '2rem' }}>
      <h1>{pageData.title}</h1>

      {/* Implementa aquí tu diseño. El CMS solo entrega datos estructurados. */}
      {blocks?.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return <h2 key={i}>{block.value}</h2>;
          case 'paragraph':
            return <p key={i}>{block.value}</p>;
          case 'highlight':
            return <strong key={i}>{block.value}</strong>;
          case 'bulletList':
            return (
              <ul key={i}>
                {block.items.map((item, j) => <li key={j}>{item}</li>)}
              </ul>
            );
        }
      })}
    </main>
  );
}
`;
}

const createPage = async () => {
  const args = process.argv.slice(2);

  // Separar flags de los argumentos de título
  const flags = args.filter((a) => a.startsWith('--'));
  const titleParts = args.filter((a) => !a.startsWith('--'));
  const rawInput = titleParts.join(' ');

  const isLanding = flags.includes('--landing');

  if (!rawInput) {
    console.error('❌ Error: Debes proveer un título. Ejemplo: npm run create-page "Sobre Nosotros"');
    console.error('   Para landing: npm run create-page "Mi Landing" --landing');
    process.exit(1);
  }

  const slug = slugify(rawInput);
  const title = rawInput;
  const pageType = isLanding ? 'LANDING' : 'STANDARD';

  console.log(`[1] Verificando disponibilidad del slug: "${slug}"...`);
  const existingPage = await prisma.pages.findUnique({
    where: { slug },
  });

  if (existingPage) {
    console.error(`❌ Error: Ya existe una página registrada con el slug "${slug}".`);
    process.exit(1);
  }

  console.log(`[2] Generando estructura TSX estática en /web/app/(public)/${slug}... [tipo: ${pageType}]`);
  const projectRoot = path.join(process.cwd(), 'web', 'app', '(public)', slug);

  if (fs.existsSync(projectRoot)) {
    console.error(`❌ Error: La carpeta del sistema de archivos ya existe: ${projectRoot}`);
    process.exit(1);
  }

  // Crear directorio y archivo físico
  fs.mkdirSync(projectRoot, { recursive: true });
  const pagePath = path.join(projectRoot, 'page.tsx');
  const boilerplate = isLanding ? getLandingBoilerplate(slug) : getStandardBoilerplate(slug);
  fs.writeFileSync(pagePath, boilerplate, 'utf-8');

  console.log(`[3] Registrando página en base de datos...`);
  const newPage = await prisma.pages.create({
    data: {
      title,
      slug,
      type: pageType,
      contentBlocks: null,
      seo: {
        create: {
          metaTitle: `${title} - Mi Web`,
          metaDescription: `Descripción base generada para la página ${title}.`,
          canonical: `/${slug}`,
        }
      }
    }
  });

  console.log(`✅ Página "${title}" creada exitosamente.`);
  console.log(`   Tipo:     ${pageType}`);
  console.log(`   Slug:     /${slug}`);
  console.log(`   Archivo:  /web/app/(public)/${slug}/page.tsx`);
  console.log(`   DB ID:    ${newPage.id}`);

  if (isLanding) {
    console.log(`\n   💡 Landing page: edita los bloques de contenido desde el CMS en /cms/pages/${newPage.id}`);
  }
};

createPage()
  .catch((e) => {
    console.error('❌ Error interno del CLI:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
