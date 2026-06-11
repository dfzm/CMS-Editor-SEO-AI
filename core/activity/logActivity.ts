import { prisma } from '@/core/utils/db';

export enum ActivityAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export enum ActivityEntity {
  POST = 'POST',
  PAGE = 'PAGE',
  MEDIA = 'MEDIA',
  CATEGORY = 'CATEGORY',
}

export async function logActivity(
  action: ActivityAction,
  entityType: ActivityEntity,
  entityTitle: string,
  userId: string
) {
  try {
    if (!userId) {
      console.warn('[ActivityLog] Missing userId, skipping log.');
      return;
    }

    await prisma.activityLog.create({
      data: {
        action,
        entityType,
        entityTitle,
        userId,
      },
    });
  } catch (error) {
    console.error('[ActivityLog] Failed to log activity:', error);
  }
}
