import type { Product } from "./schema";

export interface ProductVariant {
  id: number;
  productId: number;
  name: string;
  price?: number | null;
  stock: number;
  sku?: string | null;
  size?: string | null;
  color?: string | null;
  options?: string[] | null;
  images?: string[] | null;
  isActive: boolean;
  createdAt?: Date | null;
}

export interface ProductWithVariants extends Product {
  variants?: ProductVariant[];
}

export interface StockInfo {
  totalStock: number;
  availableStock: number;
  hasVariants: boolean;
  variants: Array<{
    id: number;
    name: string;
    size?: string | null;
    color?: string | null;
    price?: number | null;
    stock: number;
    sku?: string | null;
    isActive: boolean;
  }>;
}

/**
 * Calculate dynamic stock information for a product
 * - If product has variants with stock, calculate total stock from all active variants
 * - If variants exist but have no stock, use product's base stock
 * - If no variants exist, use product's base stock
 */
export function calculateProductStock(product: ProductWithVariants): StockInfo {
  const variants = product.variants || [];
  const activeVariants = variants.filter(v => v.isActive !== false);
  
  if (activeVariants.length === 0) {
    // No variants - use product stock
    return {
      totalStock: product.stock || 0,
      availableStock: product.stock || 0,
      hasVariants: false,
      variants: []
    };
  }

  // Calculate total stock from all active variants
  const totalVariantStock = activeVariants.reduce((sum, variant) => {
    return sum + (variant.stock || 0);
  }, 0);

  // If variants have stock, use variant stock; otherwise use product stock
  const effectiveStock = totalVariantStock > 0 ? totalVariantStock : (product.stock || 0);
  
  // Show as having variants if variants have meaningful stock data
  const hasVariantsWithStock = totalVariantStock > 0;
  const shouldShowAsVariants = hasVariantsWithStock;

  return {
    totalStock: effectiveStock,
    availableStock: effectiveStock,
    hasVariants: shouldShowAsVariants,
    variants: activeVariants.map(variant => ({
      id: variant.id,
      name: variant.name,
      size: variant.size,
      color: variant.color,
      price: variant.price,
      // Always show actual variant stock
      stock: variant.stock || 0,
      sku: variant.sku,
      isActive: variant.isActive !== false
    }))
  };
}

/**
 * Get the display price for a product
 * - If variants exist, show price range or single price
 * - If no variants, use product price
 */
export function getProductDisplayPrice(product: ProductWithVariants): {
  minPrice: number;
  maxPrice: number;
  hasRange: boolean;
} {
  const variants = product.variants || [];
  const activeVariants = variants.filter(v => v.isActive !== false && v.price);
  
  if (activeVariants.length === 0) {
    return {
      minPrice: product.price,
      maxPrice: product.price,
      hasRange: false
    };
  }

  const prices = activeVariants.map(v => v.price!).filter(p => p > 0);
  if (prices.length === 0) {
    return {
      minPrice: product.price,
      maxPrice: product.price,
      hasRange: false
    };
  }

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return {
    minPrice,
    maxPrice,
    hasRange: minPrice !== maxPrice
  };
}

/**
 * Check if a product is in stock
 */
export function isProductInStock(product: ProductWithVariants): boolean {
  const stockInfo = calculateProductStock(product);
  return stockInfo.availableStock > 0;
}

/**
 * Get available stock for a specific variant
 */
export function getVariantStock(variantId: number, variants: ProductVariant[]): number {
  const variant = variants.find(v => v.id === variantId);
  return variant ? (variant.stock || 0) : 0;
}

/**
 * Check if enough stock is available for an order
 */
export function checkStockAvailability(
  product: ProductWithVariants,
  quantity: number,
  variantId?: number
): { available: boolean; maxQuantity: number; message?: string } {
  const stockInfo = calculateProductStock(product);
  
  if (variantId && stockInfo.hasVariants) {
    // Check specific variant stock
    const variant = stockInfo.variants.find(v => v.id === variantId);
    if (!variant) {
      return {
        available: false,
        maxQuantity: 0,
        message: "Variant not found"
      };
    }
    
    if (variant.stock < quantity) {
      return {
        available: false,
        maxQuantity: variant.stock,
        message: `Only ${variant.stock} items available for this variant`
      };
    }
    
    return {
      available: true,
      maxQuantity: variant.stock
    };
  } else {
    // Check total product stock
    if (stockInfo.availableStock < quantity) {
      return {
        available: false,
        maxQuantity: stockInfo.availableStock,
        message: `Only ${stockInfo.availableStock} items available`
      };
    }
    
    return {
      available: true,
      maxQuantity: stockInfo.availableStock
    };
  }
}

/**
 * Reduce stock after purchase
 * Returns updated stock quantities
 */
export function reduceStock(
  currentStock: number,
  quantity: number
): number {
  return Math.max(0, currentStock - quantity);
}

/**
 * Calculate variant-specific stock based on color and size selection
 */
export function calculateVariantStock(
  product: ProductWithVariants,
  variantColor?: string | null,
  variantSize?: string | null
): number {
  const variants = product.variants || [];
  const activeVariants = variants.filter(v => v.isActive !== false);
  
  if (activeVariants.length === 0) {
    return product.stock || 0;
  }

  // If no variant selection provided, calculate total stock
  if (!variantColor && !variantSize) {
    const totalVariantStock = activeVariants.reduce((total, variant) => total + (variant.stock || 0), 0);
    // If variants have no stock but product has stock, use product stock
    return totalVariantStock > 0 ? totalVariantStock : (product.stock || 0);
  }

  // Find matching variants based on selection
  const matchingVariants = activeVariants.filter(variant => {
    const colorMatch = !variantColor || variant.name === variantColor || variant.color === variantColor;
    const sizeMatch = !variantSize || variant.size === variantSize || 
                     (variant.options && variant.options[0] === variantSize);
    return colorMatch && sizeMatch;
  });

  // If exact match found, return its stock (or product stock if variant has no stock)
  if (matchingVariants.length === 1) {
    const variantStock = matchingVariants[0].stock || 0;
    return variantStock > 0 ? variantStock : (product.stock || 0);
  }

  // If multiple matches or no exact match, sum matching variants
  const totalMatchingStock = matchingVariants.reduce((total, variant) => total + (variant.stock || 0), 0);
  return totalMatchingStock > 0 ? totalMatchingStock : (product.stock || 0);
}

/**
 * Calculate variant-specific pricing based on color and size selection
 */
export function calculateVariantPrice(
  product: ProductWithVariants,
  variantColor?: string | null,
  variantSize?: string | null
): { price: number; comparePrice?: number | null } {
  const variants = product.variants || [];
  const activeVariants = variants.filter(v => v.isActive !== false);
  
  // If no variants exist, return product base pricing
  if (activeVariants.length === 0) {
    return {
      price: product.price,
      comparePrice: product.comparePrice
    };
  }

  // If no variant selection provided, return product base pricing
  if (!variantColor && !variantSize) {
    return {
      price: product.price,
      comparePrice: product.comparePrice
    };
  }

  // Find matching variant based on selection
  const matchingVariant = activeVariants.find(variant => {
    const colorMatch = !variantColor || variant.name === variantColor || variant.color === variantColor;
    const sizeMatch = !variantSize || variant.size === variantSize || 
                     (variant.options && variant.options[0] === variantSize);
    return colorMatch && sizeMatch;
  });

  if (matchingVariant && matchingVariant.price) {
    return {
      price: matchingVariant.price,
      comparePrice: product.comparePrice // Use product's compare price as fallback
    };
  }

  // If color is selected but no size, use first variant of that color
  if (variantColor && !variantSize) {
    const colorVariant = activeVariants.find(variant => 
      variant.name === variantColor || variant.color === variantColor
    );
    if (colorVariant && colorVariant.price) {
      return {
        price: colorVariant.price,
        comparePrice: product.comparePrice
      };
    }
  }

  // Fallback to product base pricing
  return {
    price: product.price,
    comparePrice: product.comparePrice
  };
}