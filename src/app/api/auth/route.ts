import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { password } = await request.json();
  const correctPassword = process.env.ACCESS_PASSWORD || 'love'; // Default fallback (should be changed)

  if (password === correctPassword) {
    // Set cookie
    (await cookies()).set('auth', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
}
