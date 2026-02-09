'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Product } from '@/lib/firestore';
import { getUserSession } from '@/lib/auth';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    if (!getUserSession()) {
      router.push('/password');
      return;
    }

    loadProduct();
  }, [params.id, router]);

  const loadProduct = async () => {
    try {
      const response = await fetch(`/api/products/${params.id}`);
      if (!response.ok) {
        throw new Error('Product not found');
      }
      const data = await response.json();
      setProduct(data);
      if (data.sizes && data.sizes.length > 0) {
        setSelectedSize(data.sizes[0]);
      }
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-black">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600"
          >
            Back to Store
          </button>
        </div>
      </div>
    );
  }

  const currentImage = product.images && product.images.length > 0 
    ? product.images[selectedImageIndex] 
    : '/placeholder.jpg';

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-black text-white py-4 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-white hover:text-orange-500 transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold">SAZZÓN</h1>
          <div className="w-8"></div> {/* Spacer for centering */}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div>
            <div className="relative aspect-square w-full bg-gray-100 mb-4">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={currentImage}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-400">No Image</span>
                </div>
              )}
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative aspect-square border-2 ${
                      selectedImageIndex === index
                        ? 'border-orange-500'
                        : 'border-gray-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 25vw, 12.5vw"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-black mb-4">
              {product.name}
            </h1>
            
            <div className="mb-6">
              <p className="text-orange-500 font-bold text-3xl mb-2">
                ${product.price.toFixed(2)}
              </p>
              <p className="text-gray-600 text-sm">
                Delivery: ${product.deliveryPrice.toFixed(2)}
              </p>
            </div>

            <div className="mb-6">
              <p className="text-gray-700 whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-black mb-2">
                  Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border-2 transition-colors ${
                        selectedSize === size
                          ? 'border-orange-500 bg-orange-50 text-orange-500'
                          : 'border-gray-300 text-black hover:border-orange-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              className="w-full py-3 bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors"
              onClick={() => {
                // Add to cart functionality can be added here
                alert('Add to cart functionality coming soon!');
              }}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
