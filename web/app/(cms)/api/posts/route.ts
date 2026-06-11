import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { decrypt } from '@/cms/auth/session';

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

    const posts = await prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { name: true, email: true }
        }
      }
    });

    return NextResponse.json({ posts });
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

    // CRÍTICO: Control de Roles (Sólo SEO puede crear)
    if (session.role !== 'SEO') {
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden crear posts' }, { status: 403 });
    }

    const body = await req.json();
    const { title, slug, content, excerpt, featuredImage, published, categoryId } = body;

    if (!title || !slug || !content) {
      return NextResponse.json({ error: 'Faltan campos obligatorios (title, slug, content)' }, { status: 400 });
    }

    // Check slug doesn't exist
    const existing = await prisma.post.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: 'El slug ya está en uso' }, { status: 400 });
    }

    const publishedAt = published ? new Date() : null;

    const newPost = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        published,
        publishedAt,
        authorId: session.userId,
        categoryId: categoryId || null,
        seo: {
          create: {
            metaTitle: title, // Defaults a título
            metaDescription: excerpt
          }
        }
      }
    });

    // Registrar en Activity Feed (no bloqueante)
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.CREATE, ActivityEntity.POST, newPost.title, session.userId as string);
    });

    return NextResponse.json({ success: true, post: newPost }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
