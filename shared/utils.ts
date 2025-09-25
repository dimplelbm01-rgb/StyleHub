import { z } from "zod";

/**
 * Generates a URL-friendly slug from a given string
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Generates a unique slug by appending a number if needed
 */
export function generateUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  let slug = baseSlug;
  let counter = 1;
  
  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
}

/**
 * Auto-generates meta title from product name
 */
export function generateMetaTitle(productName: string, categoryName?: string): string {
  const baseTitle = productName;
  const suffix = categoryName ? ` | ${categoryName}` : ' | Premium Quality';
  
  // Ensure meta title doesn't exceed 60 characters
  const maxLength = 60;
  if ((baseTitle + suffix).length <= maxLength) {
    return baseTitle + suffix;
  }
  
  // Truncate if too long
  const availableSpace = maxLength - suffix.length;
  return baseTitle.substring(0, availableSpace - 3) + '...' + suffix;
}

/**
 * Auto-generates meta description from product name and description
 */
export function generateMetaDescription(
  productName: string, 
  description?: string,
  price?: number
): string {
  let metaDesc = `Buy ${productName}`;
  
  if (price) {
    metaDesc += ` for $${price.toFixed(2)}`;
  }
  
  if (description) {
    const cleanDesc = description.replace(/<[^>]*>/g, '').trim(); // Remove HTML tags
    const remainingSpace = 160 - metaDesc.length - 20; // Reserve space for ending
    if (cleanDesc.length > 0 && remainingSpace > 20) {
      metaDesc += `. ${cleanDesc.substring(0, remainingSpace)}`;
    }
  }
  
  metaDesc += '. Free shipping on all orders.';
  
  // Ensure meta description doesn't exceed 160 characters
  if (metaDesc.length > 160) {
    metaDesc = metaDesc.substring(0, 157) + '...';
  }
  
  return metaDesc;
}

/**
 * Validates slug format
 */
export const slugSchema = z.string()
  .min(1, "Slug is required")
  .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
  .refine((slug) => !slug.startsWith('-') && !slug.endsWith('-'), 
    "Slug cannot start or end with a hyphen");

/**
 * SEO validation schemas
 */
export const seoSchemas = {
  metaTitle: z.string()
    .max(60, "Meta title must be 60 characters or less")
    .optional(),
    
  metaDescription: z.string()
    .max(160, "Meta description must be 160 characters or less")
    .optional(),
};