'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/firestore';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.images && product.images.length > 0 ? product.images[0] : '/placeholder.jpg';

  return (
    <Link href={`/product/${product.id}`} className="group">
      <div className="bg-white overflow-hidden transition-transform hover:scale-105">
        <div className="relative aspect-square w-full bg-gray-100">
          {product.images && product.images.length > 0 ? (
            <Image
              src={mainImage}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <span className="text-gray-400">No Image</span>
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-black mb-2 group-hover:text-orange-500 transition-colors">
            {product.name}
          </h3>
          <p className="text-orange-500 font-bold text-lg">
            ${product.price.toFixed(2)}
          </p>
        </div>
      </div>
    </Link>
  );
}
