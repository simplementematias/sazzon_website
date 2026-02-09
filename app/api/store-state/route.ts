import { NextRequest, NextResponse } from 'next/server';
import { getStoreConfig } from '@/lib/firestore';
import { adminDb } from '@/lib/firebase-admin';

async function checkAdminAuth(request: NextRequest): Promise<boolean> {
  const adminSession = request.cookies.get('admin_session');
  return adminSession?.value === 'authenticated';
}

export async function GET() {
  try {
    const config = await getStoreConfig();
    
    if (!config) {
      return NextResponse.json({
        isBlocked: true,
        message: 'Store configuration not found'
      });
    }

    return NextResponse.json({
      isBlocked: config.isBlocked,
      openDate: config.openDate?.toDate() || null,
    });
  } catch (error: any) {
    console.error('Error fetching store state:', error);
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
        { message: 'Unauthorized. Only admins can open or block the store.' },
        { status: 401 }
      );
    }

    const { isBlocked, openDate } = await request.json();

    const configRef = adminDb.collection('storeConfig').doc('config');
    const configSnap = await configRef.get();

    const updates: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (typeof isBlocked === 'boolean') {
      updates.isBlocked = isBlocked;
    }

    if (openDate !== undefined) {
      updates.openDate = openDate ? new Date(openDate) : null;
    }

    if (configSnap.exists) {
      await configRef.update(updates);
    } else {
      await configRef.set({
        id: 'config',
        isBlocked: isBlocked ?? true,
        sharedPassword: '',
        openDate: openDate ? new Date(openDate) : null,
        ...updates,
      });
    }

    const newIsBlocked = typeof isBlocked === 'boolean' ? isBlocked : (configSnap.data() as { isBlocked?: boolean } | undefined)?.isBlocked ?? true;
    return NextResponse.json({
      message: 'Store state updated successfully',
      isBlocked: newIsBlocked,
    });
  } catch (error: any) {
    console.error('Error updating store state:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
