import { Product, Category, User, Order, OrderItem, Review } from "@shared/schema";

// Client-side types
export type CartItemWithProduct = {
  id: number;
  productId: number;
  quantity: number;
  variantColor?: string;
  variantSize?: string;
  variantImage?: string;
  product: Product;
};

export type Cart = {
  id: number;
  items: CartItemWithProduct[];
};

export type OrderWithItems = Order & {
  items: (OrderItem & { product: Product })[];
};

export type CategoryWithSub = Category & {
  subcategories?: CategoryWithSub[];
};

export type ProductDetailsWithRelated = Product & {
  related: Product[];
  reviews: Review[];
};

export type UserWithoutPassword = Omit<User, "password">;

// Admin dashboard types
export type DashboardStats = {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  recentOrders: Order[];
  topProducts: { 
    product: Product; 
    totalSold: number 
  }[];
  salesByDate: { 
    date: string; 
    amount: number 
  }[];
};

// Filters
export type ProductFilters = {
  categoryId?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'newest' | 'rating';
};
