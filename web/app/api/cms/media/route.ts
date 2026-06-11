import { NextResponse } from 'next/server';
import { prisma } from '@/core/utils/db';
import { uploadImage, deleteImage } from '@/core/storage/supabase';
import { decrypt } from '@/cms/auth/session';

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1 MB
const MAX_MONTHLY_QUOTA = 100 * 1024 * 1024; // 100 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export async function GET(req: Request) {
  try {
    // Verificar autenticación
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const token = tokenMatch[1];
    const session = await decrypt(token);

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    // Listar todos los medios, independientemente de quién los subió
    const media = await prisma.mediaRecord.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    return NextResponse.json({ media });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // 1. Verificación de Autenticación
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const token = tokenMatch[1];
    const session = await decrypt(token);

    if (!session || !session.userId || !session.role) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    const userId = session.userId;
    const userRole = session.role;

    // 2. Extraer el FormData
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No se envió ningún archivo' }, { status: 400 });
    }

    // 3. Validaciones de archivo
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Formato no soportado. Usa JPG, PNG, WEBP o AVIF' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'El archivo excede el límite de 1 MB' }, { status: 400 });
    }

    // 4. Verificación de Cuota (Por Rol y Mes Actual)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const uploadedThisMonth = await prisma.mediaRecord.findMany({
      where: {
        role: userRole,
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      select: { sizeBytes: true }
    });

    const currentQuotaUsed = uploadedThisMonth.reduce((acc, curr) => acc + curr.sizeBytes, 0);

    if (currentQuotaUsed + file.size > MAX_MONTHLY_QUOTA) {
      return NextResponse.json({ 
        error: `Cuota excedida. Tu rol ha consumido ${(currentQuotaUsed / (1024*1024)).toFixed(2)} MB de 100 MB este mes.` 
      }, { status: 403 });
    }

    // 5. Subida a Supabase
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadResult = await uploadImage(buffer, file.name, file.type);

    // 6. Registro en Prisma
    const newRecord = await prisma.mediaRecord.create({
      data: {
        fileName: uploadResult.fileName,
        url: uploadResult.url,
        sizeBytes: uploadResult.sizeBytes,
        uploadedBy: userId,
        role: userRole,
      }
    });

    // Registrar en Activity Feed
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.CREATE, ActivityEntity.MEDIA, newRecord.fileName, session.userId as string);
    });

    return NextResponse.json({ success: true, media: newRecord }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    // 1. Verificación de Auth
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenMatch = cookieHeader.match(/cms_session=([^;]+)/);
    
    if (!tokenMatch) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const token = tokenMatch[1];
    const session = await decrypt(token);

    if (!session || !session.userId) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    const { id } = await req.json();

    if (!id) {
       return NextResponse.json({ error: 'ID de medio requerido' }, { status: 400 });
    }

    // 2. Extraer registro de la base de datos
    const record = await prisma.mediaRecord.findUnique({
      where: { id }
    });

    if (!record) {
      return NextResponse.json({ error: 'Registro no encontrado' }, { status: 404 });
    }

    // 3. Eliminar de Supabase
    await deleteImage(record.fileName);

    // 4. Eliminar de Prisma
    await prisma.mediaRecord.delete({
      where: { id }
    });

    // Registrar en Activity Feed
    import('@/core/activity/logActivity').then(({ logActivity, ActivityAction, ActivityEntity }) => {
      logActivity(ActivityAction.DELETE, ActivityEntity.MEDIA, record.fileName, session.userId as string);
    });

    return NextResponse.json({ success: true, message: 'Imagen eliminada correctamente' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
