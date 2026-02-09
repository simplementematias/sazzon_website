'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EmailForm from '@/components/EmailForm';
import PasswordForm from '@/components/PasswordForm';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/lib/firestore';
import { getUserSession } from '@/lib/auth';

export default function HomePage() {
  const router = useRouter();
  const [isBlocked, setIsBlocked] = useState<boolean | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkStoreState();
    checkAuthentication();
  }, []);

  const checkStoreState = async () => {
    try {
      const response = await fetch('/api/store-state');
      const data = await response.json();
      setIsBlocked(data.isBlocked);
      
      if (!data.isBlocked) {
        loadProducts();
      }
    } catch (error) {
      console.error('Error checking store state:', error);
      setIsBlocked(true); // Default to blocked on error
    } finally {
      setLoading(false);
    }
  };

  const checkAuthentication = () => {
    const authenticated = getUserSession();
    setIsAuthenticated(authenticated);
  };

  const loadProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const handleEmailSubmit = async (email: string) => {
    const response = await fetch('/api/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to submit email');
    }
  };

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
    await loadProducts();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  // Blocked state - show email form
  if (isBlocked) {
    return <EmailForm onSubmit={handleEmailSubmit} />;
  }

  // Store is open but user not authenticated - show password form
  if (!isAuthenticated) {
    return <PasswordForm onSubmit={handlePasswordSubmit} />;
  }

  // Store is open and user is authenticated - show products
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-black text-white py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold">SAZZÓN</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No products available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
