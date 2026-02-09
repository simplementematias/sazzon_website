import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { message: 'Password is required' },
        { status: 400 }
      );
    }

    // Get store config (classic API for Turbopack compatibility)
    const configRef = adminDb.collection('storeConfig').doc('config');
    const configSnap = await configRef.get();

    if (!configSnap.exists) {
      return NextResponse.json(
        { message: 'Store configuration not found' },
        { status: 500 }
      );
    }

    const config = configSnap.data() || {};
    const hashedPassword = config.sharedPassword;

    if (!hashedPassword) {
      return NextResponse.json(
        { message: 'Store password not configured' },
        { status: 500 }
      );
    }

    // Verify password
    const isValid = await verifyPassword(password, hashedPassword);

    if (!isValid) {
      return NextResponse.json(
        { message: 'Invalid password' },
        { status: 401 }
      );
    }

    // Set session cookie
    const response = NextResponse.json({ message: 'Authentication successful' });
    response.cookies.set('sazzon_user_session', 'authenticated', {
      httpOnly: false, // Needs to be accessible from client-side js-cookie
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    console.error('Error in authentication:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
