import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { decrypt } from '@/cms/auth/session';
import { slugify } from '@/core/utils/slugify';

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    const categories = await prisma.category.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { posts: true }
        }
      }
    });

    return NextResponse.json({ categories });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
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
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden crear categorías' }, { status: 403 });
    }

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
    if (existing) {
      return NextResponse.json({ error: 'La categoría ya existe (slug en uso)' }, { status: 400 });
    }

    const newCategory = await prisma.category.create({
      data: {
        name,
        slug
      }
    });

    // Registrar en Activity Feed
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.CREATE, ActivityEntity.CATEGORY, newCategory.name, session.userId as string);
    });

    return NextResponse.json({ success: true, category: newCategory }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
