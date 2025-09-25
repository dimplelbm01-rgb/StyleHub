import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';
import { Product } from '@shared/schema';
import { ArrowRight, Clock, Percent } from 'lucide-react';

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const SpecialOffer = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 2,
    hours: 18,
    minutes: 45,
    seconds: 12
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  // Get products on sale
  const saleProducts = products?.filter(product => 
    product.comparePrice && product.comparePrice > product.price
  ).slice(0, 3) || [];

  useEffect(() => {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 15);
    
    const timer = setInterval(() => {
      const now = new Date();
      const difference = endDate.getTime() - now.getTime();
      
      if (difference <= 0) {
        clearInterval(timer);
        return;
      }
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);
      
      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-20 bg-gradient-to-r from-red-50 to-pink-50">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Left Content */}
            <div className="p-12 lg:p-16 flex flex-col justify-center">
              <div className="space-y-8">
                {/* Badge */}
                <div className="flex items-center space-x-3">
                  <Badge className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 text-sm font-medium">
                    <Percent className="w-4 h-4 mr-1" />
                    LIMITED TIME
                  </Badge>
                  <div className="flex items-center text-red-500 text-sm font-medium">
                    <Clock className="w-4 h-4 mr-1" />
                    Ends Soon
                  </div>
                </div>

                {/* Heading */}
                <div className="space-y-4">
                  <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                    Summer Sale
                    <br />
                    <span className="text-red-500">Up to 30% Off</span>
                  </h2>
                  <p className="text-lg text-gray-600 max-w-md">
                    Don't miss out on amazing deals across our entire summer collection. 
                    Limited quantities available.
                  </p>
                </div>

                {/* Countdown Timer */}
                <div className="space-y-4">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Time Remaining</p>
                  <div className="flex space-x-4">
                    <div className="bg-gray-900 rounded-xl p-4 text-center min-w-[80px]">
                      <span className="block text-2xl font-bold text-white">{String(timeLeft.days).padStart(2, '0')}</span>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Days</span>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 text-center min-w-[80px]">
                      <span className="block text-2xl font-bold text-white">{String(timeLeft.hours).padStart(2, '0')}</span>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Hours</span>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 text-center min-w-[80px]">
                      <span className="block text-2xl font-bold text-white">{String(timeLeft.minutes).padStart(2, '0')}</span>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Mins</span>
                    </div>
                    <div className="bg-gray-900 rounded-xl p-4 text-center min-w-[80px]">
                      <span className="block text-2xl font-bold text-white">{String(timeLeft.seconds).padStart(2, '0')}</span>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">Secs</span>
                    </div>
                  </div>
                </div>

                {/* CTA Button */}
                <Button 
                  size="lg"
                  className="bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-xl font-medium group"
                  asChild
                >
                  <Link href="/products?sale=true">
                    Shop Sale Items
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Content - Sale Products */}
            <div className="bg-gray-50 p-12 lg:p-16 flex flex-col justify-center">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-8">Featured Sale Items</h3>
                
                {saleProducts.length > 0 ? (
                  <div className="space-y-6">
                    {saleProducts.map((product) => {
                      const discountPercent = product.comparePrice ? 
                        Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100) : 0;
                      
                      return (
                        <div key={product.id} className="flex items-center space-x-4 p-4 bg-white rounded-xl hover:shadow-md transition-shadow">
                          <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                            <img
                              src={product.images[0] || "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=200"}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 text-sm">{product.name}</h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-lg font-bold text-red-500">${product.price}</span>
                              {product.comparePrice && (
                                <>
                                  <span className="text-sm text-gray-500 line-through">${product.comparePrice}</span>
                                  <Badge variant="destructive" className="text-xs px-2 py-1">
                                    -{discountPercent}%
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <Percent className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600">No sale items available at the moment</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SpecialOffer;
