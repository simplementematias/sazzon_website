import { NextRequest, NextResponse } from 'next/server';
import { signInAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await signInAdmin(email, password);
    
    // Set admin session cookie
    const response = NextResponse.json({ 
      message: 'Login successful',
      user: {
        uid: user.uid,
        email: user.email,
      }
    });

    // Set secure cookie for admin session
    response.cookies.set('admin_session', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    console.error('Error in admin login:', error);
    return NextResponse.json(
      { message: error.message || 'Invalid credentials' },
      { status: 401 }
    );
  }
}
