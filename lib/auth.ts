import { signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { auth } from './firebase';
import bcrypt from 'bcryptjs';
import Cookies from 'js-cookie';

// Admin authentication (Firebase Auth)
export async function signInAdmin(email: string, password: string): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign in');
  }
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

// User password verification (shared password)
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Cookie-based session for user access
const USER_SESSION_COOKIE = 'sazzon_user_session';
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export function setUserSession(): void {
  const expires = new Date(Date.now() + SESSION_DURATION);
  Cookies.set(USER_SESSION_COOKIE, 'authenticated', { expires });
}

export function getUserSession(): boolean {
  return Cookies.get(USER_SESSION_COOKIE) === 'authenticated';
}

export function clearUserSession(): void {
  Cookies.remove(USER_SESSION_COOKIE);
}
