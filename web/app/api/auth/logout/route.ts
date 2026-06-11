import { NextResponse } from 'next/server';
import { deleteSession } from '@/cms/auth/session';

export async function POST() {
  await deleteSession();
  return NextResponse.json({ success: true, redirect: '/cms/login' });
}
