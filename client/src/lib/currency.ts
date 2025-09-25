// Currency formatting utilities for Indian Rupees
export function formatPrice(price: number | null | undefined): string {
  if (price == null) return "₹0";
  
  // Convert to Indian formatting with commas
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

export function formatPriceCompact(price: number | null | undefined): string {
  if (price == null) return "₹0";
  
  // For large numbers, use compact notation (₹1.2L for 120,000)
  if (price >= 100000) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      notation: 'compact',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(price);
  }
  
  return formatPrice(price);
}

export function formatPriceRange(minPrice: number, maxPrice: number): string {
  if (minPrice === maxPrice) {
    return formatPrice(minPrice);
  }
  return `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`;
}

export function parsePrice(priceString: string): number {
  // Remove currency symbols and parse
  const cleanString = priceString.replace(/[₹,\s]/g, '');
  return parseFloat(cleanString) || 0;
}

export const CURRENCY_SYMBOL = "₹";
export const CURRENCY_CODE = "INR";

// Alias for formatPrice to maintain compatibility
export const formatCurrency = formatPrice;