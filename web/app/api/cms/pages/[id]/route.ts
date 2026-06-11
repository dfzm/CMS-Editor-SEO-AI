import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const page = await prisma.pages.findUnique({
      where: { id },
      include: { seo: true },
      // type y contentBlocks son campos del modelo, se incluyen automáticamente
    });

    if (!page) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { title, slug } = await req.json();

    if (!title || !slug) {
      return NextResponse.json({ error: 'Missing title or slug' }, { status: 400 });
    }

    // Check slug uniqueness
    const existing = await prisma.pages.findFirst({
      where: {
        slug,
        id: { not: id },
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug already taken' }, { status: 400 });
    }

    const updated = await prisma.pages.update({
      where: { id },
      data: { title, slug },
    });

    // Registrar en Activity Feed
    // Ojo: no tenemos userId verificado en el endpoint actual, así que pasamos un placeholder o "SISTEMA" 
    // Lo ideal es verificar la sesión aquí también como en posts.
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.UPDATE, ActivityEntity.PAGE, updated.title, 'SYSTEM'); 
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
