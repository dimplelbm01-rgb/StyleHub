import React from 'react';
import { useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { Product } from '@shared/schema';


import ProductDetails from '@/components/product/product-details';
import { Loader2 } from 'lucide-react';

const ProductDetailsPage: React.FC = () => {
  const [, params] = useRoute('/product/:slug');
  const productSlug = params?.slug;
  
  // Fetch product
  const { data: product, isLoading, error } = useQuery<Product>({
    queryKey: [`/api/products/${productSlug}`],
    queryFn: getQueryFn({ on401: 'returnNull' }),
    enabled: !!productSlug,
  });
  
  // Fetch wishlist to check if product is in wishlist
  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ['/api/wishlist'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });
  
  // Check if product is in wishlist
  const isInWishlist = React.useMemo(() => {
    if (!product || !wishlistProducts) return false;
    return wishlistProducts.some(item => item.id === product.id);
  }, [product, wishlistProducts]);

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="container mx-auto px-4 py-16 text-center">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Error</h2>
            <p className="mb-6">
              There was an error loading the product. Please try again later.
            </p>
          </div>
        ) : product ? (
          <ProductDetails product={product} isInWishlist={isInWishlist} />
        ) : (
          <div className="container mx-auto px-4 py-16 text-center">
            <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
            <p className="mb-6">
              The product you're looking for doesn't exist or has been removed.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductDetailsPage;
