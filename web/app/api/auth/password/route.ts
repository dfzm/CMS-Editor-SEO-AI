import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { getCurrentUserWithPassword } from '@/cms/auth/current-user';
import { prisma } from '@/core/utils/db';

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUserWithPassword();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword.trim() || !newPassword.trim()) {
      return NextResponse.json({ error: 'Todos los campos son obligatorios.' }, { status: 400 });
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'La nueva contraseña debe tener al menos 8 caracteres.' },
        { status: 400 }
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return NextResponse.json({ error: 'La contraseña actual no es correcta.' }, { status: 401 });
    }

    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return NextResponse.json(
        { error: 'La nueva contraseña debe ser distinta a la actual.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.users.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return NextResponse.json({ success: true, message: 'Contraseña actualizada correctamente.' });
  } catch (error) {
    console.error('Password update error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
