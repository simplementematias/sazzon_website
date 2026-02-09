import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { adminDb } from '@/lib/firebase-admin';

// Helper to check admin authentication
async function checkAdminAuth(request: NextRequest): Promise<boolean> {
  const adminSession = request.cookies.get('admin_session');
  return adminSession?.value === 'authenticated';
}

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAdminAuth(request))) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const configRef = adminDb.collection('storeConfig').doc('config');
    const configSnap = await configRef.get();

    if (!configSnap.exists) {
      return NextResponse.json({
        id: 'config',
        isBlocked: true,
        sharedPassword: '',
        openDate: null,
        updatedAt: new Date(),
      });
    }

    const config = configSnap.data() || {};
    return NextResponse.json({
      id: configSnap.id,
      ...config,
    });
  } catch (error: any) {
    console.error('Error fetching config:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!(await checkAdminAuth(request))) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { sharedPassword, ...otherUpdates } = body;

    const updates: any = { ...otherUpdates };

    // Hash password if provided
    if (sharedPassword && typeof sharedPassword === 'string') {
      updates.sharedPassword = await hashPassword(sharedPassword);
    }

    const configRef = adminDb.collection('storeConfig').doc('config');
    const configSnap = await configRef.get();

    updates.updatedAt = new Date();

    if (configSnap.exists) {
      await configRef.update(updates);
    } else {
      await configRef.set({
        id: 'config',
        isBlocked: true,
        sharedPassword: '',
        openDate: null,
        ...updates,
      });
    }

    return NextResponse.json({ 
      message: 'Configuration updated successfully' 
    });
  } catch (error: any) {
    console.error('Error updating config:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
