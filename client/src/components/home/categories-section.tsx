import React from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Category } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

const CategoriesSection = () => {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const mainCategories =
    categories?.filter((cat) => !cat.parentId).slice(0, 6) || [];

  const renderSkeletons = () => {
    return Array(6)
      .fill(0)
      .map((_, index) => (
        <div key={index} className="group">
          <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-[4/3]">
            <Skeleton className="w-full h-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent">
              <div className="absolute bottom-6 left-6">
                <Skeleton className="h-6 w-24 bg-white/30" />
              </div>
            </div>
          </div>
        </div>
      ));
  };

  const CategoryCard = ({ category }: { category: Category }) => (
    <Link href={`/category/${category.slug}`} className="group block">
      <div className="relative bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden aspect-[4/3] hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        {/* Category Image Placeholder */}
        {/* <div className="w-full h-full bg-gradient-to-br from-primary/20 to-purple-200/30 flex items-center justify-center">
          <div className="text-6xl opacity-20">
            {category.name === 'Clothing' && '👕'}
            {category.name === 'Electronics' && '💻'}
            {category.name === 'Books' && '📚'}
            {category.name === 'Home & Garden' && '🏠'}
            {category.name === 'Sports' && '⚽'}
            {category.name === 'Beauty' && '💄'}
            {!['Clothing', 'Electronics', 'Books', 'Home & Garden', 'Sports', 'Beauty'].includes(category.name) && '🛍️'}
          </div>
        </div> */}

        {/* Gradient Overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent "
          style={{
            backgroundImage: `url(${category.image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Category Info */}
          <div className="absolute bottom-6 left-6 right-6">
            <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-white transition-colors">
              {category.name}
            </h3>
            <div className="flex items-center text-white/80 text-sm">
              <span>Explore collection</span>
              <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Hover Effect */}
        <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
    </Link>
  );

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Shop By Category
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse through our carefully curated categories to find exactly what
            you're looking for.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading
            ? renderSkeletons()
            : mainCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
        </div>

        {/* View All Categories */}
        {mainCategories.length > 0 && (
          <div className="text-center mt-12">
            <Link
              href="/products"
              className="inline-flex items-center text-primary hover:text-primary/80 font-medium text-lg group"
            >
              View All Categories
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoriesSection;
