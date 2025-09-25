import React from 'react';
import { Product } from '@shared/schema';
import ProductCard from '@/components/ui/product-card';
import { Loader2 } from 'lucide-react';

interface MobileProductGridProps {
  products: Product[];
  loading?: boolean;
  title?: string;
  showTitle?: boolean;
}

export const MobileProductGrid: React.FC<MobileProductGridProps> = ({
  products,
  loading = false,
  title = "Products",
  showTitle = true
}) => {
  if (loading) {
    return (
      <div className="py-8">
        <div className="flex justify-center items-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-gray-500">No products found</p>
      </div>
    );
  }

  return (
    <div className="py-4">
      {showTitle && (
        <h2 className="text-lg font-semibold mb-4 px-4 md:px-0">{title}</h2>
      )}
      
      {/* Mobile: 2 columns, Tablet: 3 columns, Desktop: 4 columns */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 px-4 md:px-0">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="w-full"
          />
        ))}
      </div>
    </div>
  );
};

export default MobileProductGrid;