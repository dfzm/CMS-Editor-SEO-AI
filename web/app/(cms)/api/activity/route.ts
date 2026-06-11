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

    // Obtenemos las últimas 15 actividades
    const activities = await prisma.activityLog.findMany({
      take: 15,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    return NextResponse.json({ activities });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
