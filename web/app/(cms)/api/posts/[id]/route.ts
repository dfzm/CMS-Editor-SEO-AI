import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { decrypt } from '@/cms/auth/session';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        seo: true,
        author: {
          select: { name: true, email: true }
        }
      }
    });

    if (!post) {
      return NextResponse.json({ error: 'Post no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId || !session.role) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    // CRÍTICO: Control de Roles
    if (session.role !== 'SEO') {
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden editar posts' }, { status: 403 });
    }

    const body = await req.json();
    const { title, slug, content, excerpt, featuredImage, published, seoInfo, categoryId } = body;

    const existingPost = await prisma.post.findUnique({ where: { id } });
    if (!existingPost) {
      return NextResponse.json({ error: 'Post no encontrado' }, { status: 404 });
    }

    // Handle slug uniqueness if slug changed
    if (slug && slug !== existingPost.slug) {
      const slugExists = await prisma.post.findUnique({ where: { slug } });
      if (slugExists) {
        return NextResponse.json({ error: 'El slug ya está en uso' }, { status: 400 });
      }
    }

    let publishedAt = existingPost.publishedAt;
    if (published && !existingPost.published) {
      publishedAt = new Date();
    } else if (!published) {
      publishedAt = null;
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        published,
        publishedAt,
        categoryId: categoryId || null,
        seo: seoInfo ? {
          upsert: {
            create: seoInfo,
            update: seoInfo
          }
        } : undefined
      },
      include: { seo: true }
    });

    // Registrar en Activity Feed
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.UPDATE, ActivityEntity.POST, updatedPost.title, session.userId as string);
    });

    return NextResponse.json({ success: true, post: updatedPost });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const session = await decrypt(tokenMatch[1]);
    if (!session || !session.userId || !session.role) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    // CRÍTICO: Control de Roles
    if (session.role !== 'SEO') {
      return NextResponse.json({ error: 'Prohibido: Solo usuarios con rol SEO pueden borrar posts' }, { status: 403 });
    }

    const postToDelete = await prisma.post.findUnique({
      where: { id },
      select: { title: true }
    });

    await prisma.post.delete({
      where: { id }
    });

    // Registrar en Activity Feed
    if (postToDelete) {
      import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
        logActivity(ActivityAction.DELETE, ActivityEntity.POST, postToDelete.title, session.userId as string);
      });
    }

    return NextResponse.json({ success: true, message: 'Post eliminado' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
