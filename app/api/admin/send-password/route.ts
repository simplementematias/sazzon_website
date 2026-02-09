import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { sendPasswordEmail } from '@/lib/email';

async function checkAdminAuth(request: NextRequest): Promise<boolean> {
  const adminSession = request.cookies.get('admin_session');
  return adminSession?.value === 'authenticated';
}

// Send the store password to collected emails (one or all not yet notified).
// Admin must provide the password in the request; it is not read from stored hash.
export async function POST(request: NextRequest) {
  try {
    if (!(await checkAdminAuth(request))) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { password, emailId } = body;

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { message: 'Password to send is required' },
        { status: 400 }
      );
    }

    const configRef = adminDb.collection('storeConfig').doc('config');
    const configSnap = await configRef.get();
    const openDate = configSnap.exists
      ? (configSnap.data()?.openDate?.toDate?.() ?? null)
      : null;

    if (emailId) {
      const docRef = adminDb.collection('emails').doc(emailId);
      const snap = await docRef.get();
      if (!snap.exists) {
        return NextResponse.json({ message: 'Email not found' }, { status: 404 });
      }
      const data = snap.data()!;
      const email = data.email as string;
      await sendPasswordEmail(email, password, openDate ?? undefined);
      await docRef.update({ notified: true });
      return NextResponse.json({
        message: 'Password sent to ' + email,
        sent: 1,
      });
    }

    const snapshot = await adminDb
      .collection('emails')
      .where('notified', '==', false)
      .get();

    let sent = 0;
    const errors: string[] = [];

    for (const doc of snapshot.docs) {
      const email = doc.data().email as string;
      try {
        await sendPasswordEmail(email, password, openDate ?? undefined);
        await doc.ref.update({ notified: true });
        sent++;
      } catch (err: any) {
        errors.push(`${email}: ${err.message || 'Failed'}`);
      }
    }

    return NextResponse.json({
      message: sent === snapshot.docs.length
        ? `Password sent to ${sent} email(s).`
        : `Sent to ${sent} email(s).${errors.length ? ' Errors: ' + errors.join('; ') : ''}`,
      sent,
      errors: errors.length ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Error sending password emails:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
