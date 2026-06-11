import { notFound } from 'next/navigation';
import { prisma } from '@/core/utils/db';
import PostEditorClient from './PostEditorClient';

export default async function PostEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === 'new';

  let initialData = undefined;

  if (!isNew) {
    const post = await prisma.post.findUnique({
      where: { id },
      include: { seo: true }
    });

    if (!post) {
      notFound();
    }
    
    initialData = post;
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <PostEditorClient 
      id={id} 
      initialData={initialData} 
      categories={categories} 
    />
  );
}
