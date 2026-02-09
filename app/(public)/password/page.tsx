'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import PasswordForm from '@/components/PasswordForm';
import { getUserSession } from '@/lib/auth';

export default function PasswordPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if already authenticated
    if (getUserSession()) {
      router.push('/');
    }
  }, [router]);

  const handlePasswordSubmit = async (password: string) => {
    const response = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Invalid password');
    }

    setIsAuthenticated(true);
    router.push('/');
  };

  return <PasswordForm onSubmit={handlePasswordSubmit} />;
}
