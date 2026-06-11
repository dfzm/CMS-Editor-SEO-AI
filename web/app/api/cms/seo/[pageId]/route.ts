import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';

export async function GET(req: Request, { params }: { params: Promise<{ pageId: string }> }) {
  try {
    const { pageId } = await params;
    const seo = await prisma.seo.findUnique({
      where: { pageId },
    });

    if (!seo) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(seo);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ pageId: string }> }) {
  try {
    const { pageId } = await params;
    const role = req.headers.get('x-user-role');
    if (role !== 'SEO') {
      return NextResponse.json({ error: 'Forbidden. Only SEO role can update metadata.' }, { status: 403 });
    }

    const data = await req.json();

    const updated = await prisma.seo.upsert({
      where: { pageId },
      update: {
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        ogTitle: data.ogTitle,
        ogDescription: data.ogDescription,
        canonical: data.canonical,
        noIndex: Boolean(data.noIndex),
      },
      create: {
        pageId,
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        ogTitle: data.ogTitle,
        ogDescription: data.ogDescription,
        canonical: data.canonical,
        noIndex: Boolean(data.noIndex),
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Error' }, { status: 500 });
  }
}
