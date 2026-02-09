import { NextRequest, NextResponse } from 'next/server';
import { addEmailSubmission } from '@/lib/firestore';

// Rate limiting (simple in-memory store - in production, use Redis)
const emailSubmissions = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const MAX_SUBMISSIONS_PER_HOUR = 3;

function checkRateLimit(email: string): boolean {
  const now = Date.now();
  const submissions = emailSubmissions.get(email) || [];
  const recentSubmissions = submissions.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (recentSubmissions.length >= MAX_SUBMISSIONS_PER_HOUR) {
    return false;
  }

  recentSubmissions.push(now);
  emailSubmissions.set(email, recentSubmissions);
  return true;
}

// Landing form: only save the email. You send the password later from the admin panel.
export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { message: 'Invalid email address' },
        { status: 400 }
      );
    }

    if (!checkRateLimit(email)) {
      return NextResponse.json(
        { message: 'Too many submissions. Please try again later.' },
        { status: 429 }
      );
    }

    const emailId = await addEmailSubmission(email);

    return NextResponse.json({
      message: 'Email submitted successfully. You will be notified when the store opens.',
      emailId,
    });
  } catch (error: any) {
    console.error('Error in email submission:', error);
    return NextResponse.json(
      { message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
