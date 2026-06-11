import { UserRole } from '@prisma/client';
import { getSession } from '@/cms/auth/session';
import { prisma } from '@/core/utils/db';

type CurrentUserBase = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type CurrentUser = CurrentUserBase;
export type CurrentUserWithPassword = CurrentUserBase & {
  password: string;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const user = await prisma.users.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  return user;
}

export async function getCurrentUserWithPassword(): Promise<CurrentUserWithPassword | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const user = await prisma.users.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      password: true,
    },
  });

  return user;
}
