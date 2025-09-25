import React from "react";

// New eye-catching design components
import HeroCarousel from "@/components/home/new/hero-carousel";
import FeaturedCategories from "@/components/home/new/featured-categories";
import TrendingProducts from "@/components/home/new/trending-products";
import ShortlistShowcase from "@/components/home/new/shortlist-showcase";
import SeasonalCollection from "@/components/home/new/seasonal-collection";
import BestSellers from "@/components/home/new/best-sellers-redesigned";
import NewArrivals from "@/components/home/new/new-arrivals";
import SaleOffers from "@/components/home/new/sale-offers";
import SummerCollection from "@/components/home/new/summer-collection";
import RecentlyViewed from "@/components/home/new/recently-viewed";
import RecommendedProducts from "@/components/home/new/recommended-products";

const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 bg-gray-50">
        {/* 1. Hero Banner Carousel */}
        <HeroCarousel />
        
        {/* 2. Featured Categories */}
        <FeaturedCategories />
        
        {/* 3. Best Sellers - Mobile App Style */}
        <BestSellers />
        
        {/* 4. Trending Products */}
        <TrendingProducts />
        
        {/* 5. New Arrivals */}
        <NewArrivals />
        
        {/* 6. Sale/Offers Section */}
        <SaleOffers />
        
        {/* 7. Seasonal Collection */}
        <SeasonalCollection />
        
        {/* 8. Shortlist Showcase */}
        <ShortlistShowcase />
        
        {/* 9. Summer Collection */}
        <SummerCollection />
        
        {/* 10. Recently Viewed */}
        <RecentlyViewed />
        
        {/* 11. Recommended for You */}
        <RecommendedProducts />
      </main>
    </div>
  );
};

export default HomePage;
