import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";
import { useRegional } from "@/contexts/regional-context";

const SummerCollection = () => {
  const { formatCurrency } = useRegional();

  // Mock product data for demonstration purposes
  const products = [
    {
      id: 1,
      name: "Flowy Maxi Dress",
      price: 79.99,
      originalPrice: 99.99,
      imageUrl: "https://images.unsplash.com/photo-1618108164650-46d50a5c5a96?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      category: "Dresses",
      rating: 4.5,
    },
    {
      id: 2,
      name: "Striped Linen Shirt",
      price: 45.50,
      originalPrice: null,
      imageUrl: "https://images.unsplash.com/photo-1603783984817-607f7c3f7021?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      category: "Tops",
      rating: 4.8,
    },
    {
      id: 3,
      name: "High-Waisted Shorts",
      price: 35.00,
      originalPrice: 42.00,
      imageUrl: "https://images.unsplash.com/photo-1620702708493-720f270e7b4a?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      category: "Bottoms",
      rating: 4.2,
    },
  ];


  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0 rounded-3xl overflow-hidden shadow-2xl">
          {/* Left Side - Pink Section */}
          <div className="relative bg-gradient-to-br from-pink-100 to-pink-50 min-h-[400px] flex items-center justify-right">
            {/* Background Models */}
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1713425887916-111e58eba679?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Summer Fashion Models"
                className="w-full h-full object-cover opacity-90"
              />
            </div>

            {/* Text Overlay */}
            <div className="relative z-10 flex flex-col text-start items-end w-full justify-end">
              {/* White Speech Bubble */}
              <div className=" rounded-full px-8 py-6  mb-4 relative">
                <div className="text-sm font-medium text-gray-600 uppercase tracking-wide mb-2">
                  SALE UP TO 50% OFF
                </div>
                <div className="text-6xl font-bold text-black mb-3">SUMMER</div>
                <div className="text-6xl font-bold text-black mb-4">2024</div>

                <Button
                  className="bg-black text-white hover:bg-gray-800 rounded-full px-6 py-2 font-medium transition-all duration-300"
                  asChild
                >
                  <Link href="/collections/summer">SHOP NOW</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Right Side - Yellow Section */}
          <div className="relative bg-gradient-to-br from-yellow-400 to-orange-400 min-h-[400px] flex items-center">
            {/* Background Models */}
            <div className="absolute inset-0">
              <img
                src="https://images.pexels.com/photos/794064/pexels-photo-794064.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                alt="Summer Collection Models"
                className="w-full h-full object-cover opacity-80"
              />
            </div>

            {/* Text Content */}
            <div className="relative z-10 text-left pl-8 pr-16">
              <div className="text-sm font-medium text-black uppercase tracking-wide mb-3">
                SALE UP TO 50% OFF
              </div>

              <h2 className="text-4xl md:text-5xl font-bold text-black mb-6 leading-tight">
                NEW SUMMER
                <br />
                COLLECTION
              </h2>

              <Button
                className="bg-black text-white hover:bg-gray-800 rounded-lg px-8 py-3 font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                asChild
              >
                <Link href="/collections/new-summer">SHOP NOW</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <div className="container mx-auto px-6 lg:px-8 py-16">
        <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">
          Featured Summer Picks
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.map((product) => (
            <Card key={product.id} className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out">
              <div className="relative">
                <Link href={`/products/${product.id}`}>
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-64 object-cover cursor-pointer"
                  />
                  <Badge className="absolute top-3 left-3 bg-primary text-white text-xs font-semibold py-1 px-3 rounded-md">
                    {product.category}
                  </Badge>
                  {product.rating && (
                    <Badge className="absolute top-3 right-3 bg-white/80 text-black text-xs font-semibold py-1 px-3 rounded-md flex items-center space-x-1">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{product.rating}</span>
                    </Badge>
                  )}
                </Link>
              </div>
              <CardContent className="p-4">
                <Link href={`/products/${product.id}`} className="cursor-pointer">
                  <h3 className="text-lg font-bold text-gray-800 mb-2 hover:text-primary transition-colors duration-200">
                    {product.name}
                  </h3>
                </Link>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                  A stylish and comfortable option for your summer wardrobe. Perfect for any occasion.
                </p>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-bold text-primary">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice && (
                      <>
                        <span className="text-sm text-gray-500 line-through">
                          {formatCurrency(product.originalPrice)}
                        </span>
                        <Badge variant="destructive" className="text-xs">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </Badge>
                      </>
                    )}
                  </div>
                  <Button size="sm" className="rounded-full bg-primary text-white hover:bg-primary-dark">
                    <ShoppingCart className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SummerCollection;