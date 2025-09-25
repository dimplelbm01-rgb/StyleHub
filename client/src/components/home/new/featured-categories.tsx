import React from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Category } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Shirt,
  Smartphone,
  BookOpen,
  Home,
  Dumbbell,
  Palette,
  User,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { url } from "inspector";

const getCategoryIcon = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  if (
    name.includes("clothing") ||
    name.includes("fashion") ||
    name.includes("men") ||
    name.includes("women")
  )
    return Shirt;
  if (name.includes("electronics") || name.includes("tech")) return Smartphone;
  if (name.includes("books") || name.includes("education")) return BookOpen;
  if (
    name.includes("home") ||
    name.includes("living") ||
    name.includes("garden")
  )
    return Home;
  if (
    name.includes("sports") ||
    name.includes("fitness") ||
    name.includes("athletic")
  )
    return Dumbbell;
  if (
    name.includes("beauty") ||
    name.includes("personal") ||
    name.includes("care")
  )
    return Palette;
  if (name.includes("footwear") || name.includes("shoes")) return User;
  return ShoppingBag;
};

const FeaturedCategories = () => {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const mainCategories =
    categories?.filter((cat) => !cat.parentId).slice(0, 8) || [];

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-8 w-48 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(8)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="group">
                  <div className="relative bg-white rounded-3xl p-8 aspect-square shadow-sm border border-gray-100">
                    <Skeleton className="w-16 h-16 rounded-2xl mx-auto mb-4" />
                    <Skeleton className="h-6 w-24 mx-auto mb-2" />
                    <Skeleton className="h-4 w-16 mx-auto" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-4 xl:mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Shop by Category
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our curated collections across all your favorite categories
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-3 md:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6 justify-items-center md:flex flex-wrap md:justify-center md:items-center md:space-x-6 md:space-y-6 xl:gap-0">
          {/* <div className="flex flex-wrap gap-6 justify-center  "> */}
          {mainCategories.map((category, index) => {
            const IconComponent = getCategoryIcon(category.name);
            return (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group block w-full md:w-[250px] 2xl:w-[340px] mt-6"
              >
                <div
                  className="relative bg-white rounded-lg lg:rounded-3xl p-8 aspect-square shadow-sm border border-gray-100 hover:shadow-xl hover:border-gray-200 transition-all duration-500 hover:-translate-y-2 overflow-hidden "
                  style={{
                    backgroundImage: `url(${category.image})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <div className="absolute inset-0 bg-black bg-opacity-[0.3] pointer-events-none"></div>
                  {/* Background Pattern */}

                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-100/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Category Icon */}
                  <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
                    {/* <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                      <IconComponent className="w-8 h-8 text-primary" />
                    </div> */}

                    {/* Category Name */}
                    <h3 className="text-lg font-semibold text-[white] mb-2 group-hover:text-primary transition-colors text-[white] duration-300 hidden sm:block">
                      {category.name}
                    </h3>

                    {/* Category Description */}
                    <p className="text-sm text-gray-300 line-clamp-2 hidden sm:block">
                      {category.description || "Explore collection"}
                    </p>

                    {/* Hover Arrow */}
                    <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Animated border */}
                  <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-primary/20 transition-colors duration-300" />
                </div>
                {/* Category Name */}
                <h3 className="text-sm  text-center md:text-lg  text-[black] mt-3 md:mb-2 group-hover:text-primary transition-colors  duration-300 sm:hidden ">
                  {category.name}
                </h3>

                {/* Category Description */}
              </Link>
            );
          })}
        </div>

        {/* View All Categories Button */}
        {/* <div className="text-center mt-12">
          <Link 
            href="/products" 
            className="inline-flex items-center px-8 py-4 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors duration-300 group"
          >
            View All Categories
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div> */}
      </div>
    </section>
  );
};

export default FeaturedCategories;
