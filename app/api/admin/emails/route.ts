import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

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

    const snapshot = await adminDb.collection('emails').get();

    const emails = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        const createdAt = data.createdAt;
        const createdAtMs =
          createdAt?.toDate?.()?.getTime?.() ??
          (typeof createdAt?.seconds === 'number' ? createdAt.seconds * 1000 : 0);
        return {
          id: doc.id,
          email: data.email ?? '',
          notified: data.notified ?? false,
          createdAt:
            createdAt?.toDate?.()?.toISOString?.() ??
            (typeof createdAt === 'string' ? createdAt : null),
          _sort: createdAtMs,
        };
      })
      .sort((a, b) => (b._sort as number) - (a._sort as number))
      .map(({ _sort, ...rest }) => rest);

    return NextResponse.json(emails);
  } catch (error: any) {
    console.error('Error fetching emails:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
