import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';

export async function GET() {
  try {
    const pagesList = await prisma.pages.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        type: true,
        createdAt: true,
      }
    });
    
    return NextResponse.json(pagesList);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
