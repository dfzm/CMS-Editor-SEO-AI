import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { getSession } from '@/cms/auth/session';
import { validateContentBlocks } from '@/core/utils/content-blocks';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { id } = await params;

    // Verificar que la página existe y es tipo LANDING
    const page = await prisma.pages.findUnique({
      where: { id },
      select: { id: true, title: true, type: true },
    });

    if (!page) {
      return NextResponse.json({ error: 'Página no encontrada' }, { status: 404 });
    }

    if (page.type !== 'LANDING') {
      return NextResponse.json(
        { error: 'Solo las páginas de tipo LANDING admiten content blocks.' },
        { status: 400 }
      );
    }

    const body = await req.json();

    // Validación estricta: lanza Error con mensaje descriptivo si hay problema
    let validatedBlocks;
    try {
      validatedBlocks = validateContentBlocks(body.contentBlocks);
    } catch (validationError: unknown) {
      const message =
        validationError instanceof Error ? validationError.message : 'Payload inválido';
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const updated = await prisma.pages.update({
      where: { id },
      data: { contentBlocks: validatedBlocks ?? null },
    });

    // Registrar en Activity Feed solo si la operación fue exitosa.
    // Patrón establecido en FASE 12: import dinámico no bloqueante.
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.UPDATE, ActivityEntity.PAGE, page.title, session.userId);
    });

    return NextResponse.json({ contentBlocks: updated.contentBlocks });
  } catch (error) {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
