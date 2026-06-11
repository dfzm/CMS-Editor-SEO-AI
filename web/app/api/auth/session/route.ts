import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/cms/auth/current-user';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ 
      user: { 
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      } 
    });
  } catch (error) {
    return NextResponse.json({ user: null });
  }
}
