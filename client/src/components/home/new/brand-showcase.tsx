import React from 'react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';

interface Brand {
  id: number;
  name: string;
  logo: string;
  description: string;
  link: string;
  featured: boolean;
}

// Mock brand data - in a real app this would come from an API
const brands: Brand[] = [
  {
    id: 4,
    name: "Samsung",
    logo: "https://logos-world.net/wp-content/uploads/2020/04/Samsung-Logo.png",
    description: "Do What You Can't",
    link: "/brands/samsung",
    featured: true
  },
  {
    id: 6,
    name: "Zara",
    logo: "https://logos-world.net/wp-content/uploads/2020/04/Zara-Logo.png",
    description: "Love Your Curves",
    link: "/brands/zara",
    featured: true
  },
  {
    id: 7,
    name: "H&M",
    logo: "https://logos-world.net/wp-content/uploads/2020/04/HM-Logo.png",
    description: "Fashion and Quality at the Best Price",
    link: "/brands/hm",
    featured: false
  }
];

const BrandShowcase = () => {
  const featuredBrands = brands.filter(brand => brand.featured);
  const regularBrands = brands.filter(brand => !brand.featured);

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Our Brand Partners
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover premium products from the world's most trusted brands
          </p>
        </div>

        {/* Featured Brands Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {featuredBrands.map((brand) => (
            <Link 
              key={brand.id} 
              href={brand.link}
              className="group block"
            >
              <div className="bg-white rounded-2xl p-8 border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                {/* Brand Logo */}
                <div className="aspect-square flex items-center justify-center mb-4">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-w-full max-h-16 object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                </div>
                
                {/* Brand Info */}
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {brand.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {brand.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Regular Brands Marquee */}
        <div className="relative overflow-hidden py-8 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center space-x-12 animate-marquee">
            {[...regularBrands, ...regularBrands].map((brand, index) => (
              <Link 
                key={`${brand.id}-${index}`} 
                href={brand.link}
                className="flex-shrink-0 group"
              >
                <div className="w-32 h-16 flex items-center justify-center">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-w-full max-h-12 object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Partnership CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-primary to-purple-600 rounded-2xl p-8 md:p-12 text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Want to Partner with Us?
            </h3>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Join our growing network of brand partners and reach millions of customers worldwide
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/partner"
                className="inline-flex items-center px-8 py-4 bg-white text-primary rounded-xl font-semibold hover:bg-gray-100 transition-colors duration-300"
              >
                Become a Partner
              </Link>
              <Link 
                href="/brands"
                className="inline-flex items-center px-8 py-4 border border-white text-white rounded-xl font-semibold hover:bg-white hover:text-primary transition-all duration-300"
              >
                View All Brands
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}} />
    </section>
  );
};

export default BrandShowcase;