import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Product } from "@shared/schema";
import { ArrowRight, ShoppingBag, Heart } from "lucide-react";

const Banner = () => {
  const { data: featuredProducts } = useQuery<Product[]>({
    queryKey: ['/api/products/featured'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  const heroProduct = featuredProducts?.[0];

  return (
    <section className="relative bg-white overflow-hidden">
      {/* Main Hero Section */}
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[85vh] py-20">
          
          {/* Left Content */}
          <div className="space-y-8 order-2 lg:order-1">
            {/* Tag */}
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gray-100 text-sm font-medium text-gray-800">
              ✨ New Collection Available
            </div>

            {/* Main Heading */}
            <div className="space-y-6">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Discover Your
                <br />
                <span className="text-primary">Perfect Style</span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed max-w-md">
                Curated fashion pieces that blend comfort with contemporary design. 
                Find your signature look today.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-black hover:bg-gray-800 text-white px-8 py-4 rounded-lg font-medium group"
                asChild
              >
                <Link href="/products">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Shop Collection
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-4 rounded-lg font-medium"
                asChild
              >
                <Link href="/products">Explore Trends</Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="flex items-center space-x-8 pt-8">
              <div>
                <div className="text-2xl font-bold text-gray-900">500+</div>
                <div className="text-sm text-gray-600">Products</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">1K+</div>
                <div className="text-sm text-gray-600">Happy Customers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">4.8★</div>
                <div className="text-sm text-gray-600">Rating</div>
              </div>
            </div>
          </div>

          {/* Right Content - Hero Product */}
          <div className="relative order-1 lg:order-2">
            <div className="relative">
              {/* Background Circle */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-purple-100 rounded-full transform scale-110"></div>
              
              {/* Hero Product Card */}
              <div className="relative bg-white rounded-2xl shadow-xl p-8 max-w-md mx-auto">
                {heroProduct && (
                  <>
                    {/* Product Image */}
                    <div className="aspect-square rounded-xl overflow-hidden mb-6">
                      <img
                        src={heroProduct.images[0] || "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"}
                        alt={heroProduct.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-gray-900">{heroProduct.name}</h3>
                        <Button variant="ghost" size="sm" className="p-2">
                          <Heart className="w-5 h-5" />
                        </Button>
                      </div>
                      
                      <p className="text-gray-600 text-sm">{heroProduct.description?.slice(0, 80)}...</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-gray-900">${heroProduct.price}</span>
                          {heroProduct.comparePrice && (
                            <span className="text-lg text-gray-500 line-through">${heroProduct.comparePrice}</span>
                          )}
                        </div>
                        <Button size="sm" asChild>
                          <Link href={`/product/${heroProduct.slug}`}>View</Link>
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-yellow-200 rounded-full opacity-60"></div>
              <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-purple-200 rounded-full opacity-40"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Brands/Trust Section */}
      <div className="border-t border-gray-100 bg-gray-50">
        <div className="container mx-auto px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              Trusted by fashion lovers worldwide
            </p>
          </div>
          <div className="flex items-center justify-center space-x-12 opacity-40">
            {/* Brand placeholder elements */}
            <div className="w-24 h-8 bg-gray-300 rounded"></div>
            <div className="w-20 h-8 bg-gray-300 rounded"></div>
            <div className="w-28 h-8 bg-gray-300 rounded"></div>
            <div className="w-22 h-8 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;