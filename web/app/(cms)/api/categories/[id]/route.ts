import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { decrypt } from '@/cms/auth/session';
import { slugify } from '@/core/utils/slugify';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId || !session.role) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    if (session.role !== 'SEO') {
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden eliminar categorías' }, { status: 403 });
    }

    const { id } = await params;

    const categoryToDelete = await prisma.category.findUnique({
      where: { id },
      select: { name: true }
    });

    await prisma.category.delete({
      where: { id }
    });

    // Registrar en Activity Feed
    if (categoryToDelete) {
      import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
        logActivity(ActivityAction.DELETE, ActivityEntity.CATEGORY, categoryToDelete.name, session.userId as string);
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId || !session.role) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    if (session.role !== 'SEO') {
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden editar categorías' }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'El nombre es obligatorio' }, { status: 400 });
    }

    const slug = slugify(name);

    if (!slug) {
      return NextResponse.json({ error: 'No se pudo generar un slug válido' }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: 'La categoría ya existe (slug en uso)' }, { status: 400 });
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        name,
        slug
      }
    });

    // Registrar en Activity Feed
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.UPDATE, ActivityEntity.CATEGORY, updatedCategory.name, session.userId as string);
    });

    return NextResponse.json({ success: true, category: updatedCategory });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
