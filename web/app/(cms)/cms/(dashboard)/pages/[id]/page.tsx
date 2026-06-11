import { getSession } from '@/cms/auth/session';
import { prisma } from '@/core/utils/db';
import { notFound } from 'next/navigation';
import PageEditorClient from './PageEditorClient';
import type { ContentBlock } from '@/core/types/content-blocks';

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    return notFound();
  }

  const page = await prisma.pages.findUnique({
    where: { id },
    include: { seo: true },
    // type y contentBlocks se incluyen automáticamente al ser campos del modelo
  });

  if (!page) {
    return notFound();
  }

  // contentBlocks llega como Prisma.JsonValue.
  // Pasamos por unknown para el cast a ContentBlock[] (Prisma.JsonValue no es comparable directamente).
  const contentBlocks = page.contentBlocks as unknown as ContentBlock[] | null;

  return (
    <PageEditorClient
      initialPage={{ ...page, contentBlocks }}
      userRole={session.role}
    />
  );
}
