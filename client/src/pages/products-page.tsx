import React, { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, getQueryFn, queryClient } from "@/lib/queryClient";
import { Category, Product } from "@shared/schema";

import ProductCard from "@/components/ui/product-card";
import ProductFilters from "@/components/product/product-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Filter, X, Grid3X3, List, Search } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useRegional } from "@/contexts/regional-context";
import { useProductDisplaySettings } from "@/hooks/use-product-settings-public";

const ProductsPage: React.FC = () => {
  const [location] = useLocation();
  const [, params] = useRoute("/category/:slug");
  const categorySlug = params?.slug;
  const { user } = useAuth();
  const { formatCurrency } = useRegional();

  const [filters, setFilters] = useState<Record<string, any>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [isGridView, setIsGridView] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { productsPerPage, showOutOfStockProducts } = useProductDisplaySettings();

  // Parse URL search params
  React.useEffect(() => {
    console.log("Current location for parsing:", location);

    // Use window.location.search for better URL parameter parsing
    const searchParams = new URLSearchParams(window.location.search);
    console.log("Window search params:", window.location.search);
    console.log(
      "All search params:",
      Object.fromEntries(searchParams.entries()),
    );

    const initialFilters: Record<string, any> = {};

    // Extract search query
    const search = searchParams.get("search");
    console.log("Extracted search parameter:", search);
    if (search) {
      initialFilters.search = search;
      console.log("Found search parameter:", search);
    }

    // Extract sort option
    const sort = searchParams.get("sort");
    if (sort) initialFilters.sort = sort;

    // Extract sale filter
    const sale = searchParams.get("sale");
    if (sale === "true") initialFilters.sale = true;

    // Extract new filter
    const isNew = searchParams.get("new");
    if (isNew === "true") initialFilters.isNew = true;

    // Extract price range
    const minPrice = searchParams.get("minPrice");
    if (minPrice) initialFilters.minPrice = parseFloat(minPrice);

    const maxPrice = searchParams.get("maxPrice");
    if (maxPrice) initialFilters.maxPrice = parseFloat(maxPrice);

    // Extract gender
    const gender = searchParams.get("gender");
    if (gender) initialFilters.gender = gender;

    // Extract all size parameters
    const sizes = searchParams.getAll("size");
    if (sizes.length === 1) {
      initialFilters.size = sizes[0];
    } else if (sizes.length > 1) {
      initialFilters.size = sizes;
    }

    // Extract all color parameters
    const colors = searchParams.getAll("color");
    if (colors.length === 1) {
      initialFilters.color = colors[0];
    } else if (colors.length > 1) {
      initialFilters.color = colors;
    }

    // Extract all category IDs
    const categoryIds = searchParams.getAll("categoryId");
    if (categoryIds.length === 1) {
      initialFilters.categoryId = parseInt(categoryIds[0]);
    } else if (categoryIds.length > 1) {
      initialFilters.categoryId = categoryIds.map((id) => parseInt(id));
    }

    // Extract subcategory IDs
    const subcategoryIds = searchParams.getAll("subcategoryId");
    if (subcategoryIds.length === 1) {
      initialFilters.subcategoryId = parseInt(subcategoryIds[0]);
    } else if (subcategoryIds.length > 1) {
      initialFilters.subcategoryId = subcategoryIds.map((id) => parseInt(id));
    }

    // Extract detail category IDs
    const detailCategoryIds = searchParams.getAll("detailCategoryId");
    if (detailCategoryIds.length === 1) {
      initialFilters.detailCategoryId = parseInt(detailCategoryIds[0]);
    } else if (detailCategoryIds.length > 1) {
      initialFilters.detailCategoryId = detailCategoryIds.map((id) =>
        parseInt(id),
      );
    }

    // Extract featured filter
    const featured = searchParams.get("featured");
    if (featured === "true") initialFilters.featured = true;

    setFilters(initialFilters);
  }, [location]);

  // Fetch categories with hierarchy
  const { data: categories, isLoading: categoriesLoading } = useQuery<any[]>({
    queryKey: ["/api/categories?withHierarchy=true"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Find current category across all hierarchy levels
  const currentCategory = React.useMemo(() => {
    if (!categorySlug || !categories) return null;

    // Search in main categories first
    let found = categories.find((c) => c.slug === categorySlug);
    if (found) return { category: found, level: "main" };

    // Search in subcategories
    for (const mainCat of categories) {
      if (mainCat.subcategories) {
        const subcat = mainCat.subcategories.find(
          (s: any) => s.slug === categorySlug,
        );
        if (subcat) return { category: subcat, level: "sub", parent: mainCat };

        // Search in detail categories
        for (const subCat of mainCat.subcategories) {
          if (subCat.subcategories) {
            const detailCat = subCat.subcategories.find(
              (d: any) => d.slug === categorySlug,
            );
            if (detailCat)
              return {
                category: detailCat,
                level: "detail",
                parent: subCat,
                grandParent: mainCat,
              };
          }
        }
      }
    }

    return null;
  }, [categorySlug, categories]);

  // Update filters when current category changes (from URL navigation)
  React.useEffect(() => {
    // Only run if categories are loaded
    if (!categories || categoriesLoading) return;

    if (currentCategory) {
      setFilters((prevFilters) => {
        const newFilters: any = { ...prevFilters };

        // Clear previous category filters
        delete newFilters.categoryId;
        delete newFilters.subcategoryId;
        delete newFilters.detailCategoryId;

        // Set appropriate filter based on hierarchy level
        switch (currentCategory.level) {
          case "main":
            newFilters.categoryId = currentCategory.category.id;
            break;
          case "sub":
            newFilters.subcategoryId = currentCategory.category.id;
            break;
          case "detail":
            newFilters.detailCategoryId = currentCategory.category.id;
            break;
        }

        return newFilters;
      });
    } else if (categorySlug === undefined) {
      // Reset category filters when navigating to all products
      setFilters((prevFilters) => {
        const newFilters = { ...prevFilters };
        delete newFilters.categoryId;
        delete newFilters.subcategoryId;
        delete newFilters.detailCategoryId;
        return newFilters;
      });
    }
  }, [currentCategory, categorySlug, categories, categoriesLoading]);

  // Prepare filters with appropriate category hierarchy level
  const queryFilters = React.useMemo(() => {
    const baseFilters = { ...filters };

    if (currentCategory) {
      switch (currentCategory.level) {
        case "main":
          baseFilters.categoryId = currentCategory.category.id;
          break;
        case "sub":
          baseFilters.subcategoryId = currentCategory.category.id;
          break;
        case "detail":
          baseFilters.detailCategoryId = currentCategory.category.id;
          break;
      }
    }

    return baseFilters;
  }, [filters, currentCategory]);

  // Fetch products
  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", queryFilters],
    queryFn: getQueryFn({
      on401: "returnNull",
      url: "/api/products",
      params: (() => {
        const apiUrl = new URL("/api/products", window.location.origin);
        
        // Use queryFilters which includes category info from URL routing
        Object.entries(queryFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            if (Array.isArray(value)) {
              if (value.length > 0) {
                // For arrays, add each value as a separate parameter
                value.forEach((v) => {
                  if (v !== undefined && v !== null && v !== "") {
                    apiUrl.searchParams.append(key, v.toString());
                  }
                });
              }
            } else {
              apiUrl.searchParams.set(key, value.toString());
            }
          }
        });

        // Apply out of stock filter based on product settings
        if (!showOutOfStockProducts) {
          apiUrl.searchParams.set("hideOutOfStock", "true");
        }
        return Object.fromEntries(apiUrl.searchParams);
      })(),
    }),
  });
  // Calculate pagination
  const totalProducts = products?.length || 0;
  const totalPages = Math.ceil(totalProducts / productsPerPage);
  const currentProducts = products?.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );

  // Debug logging
  React.useEffect(() => {
    console.log("Filter Debug Info:");
    console.log("- Current filters:", filters);
    console.log("- Query filters (sent to API):", queryFilters);
    console.log("- Current category:", currentCategory);
    console.log("- Products from API:", products?.length, "products");
    console.log("- Products loading:", productsLoading);
    console.log("- Current products (paginated):", currentProducts?.length, "products");
    console.log("- Total products:", totalProducts);
    console.log("- Current location:", location);
    console.log("- Category slug from URL:", categorySlug);
  }, [
    filters,
    queryFilters,
    currentCategory,
    products,
    productsLoading,
    currentProducts,
    totalProducts,
    location,
    categorySlug,
  ]);

  // Fetch wishlist
  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ["/api/wishlist"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Extract ids of products in wishlist
  const wishlistProductIds =
    wishlistProducts?.map((product) => product.id) || [];

  const addToWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiRequest("POST", "/api/wishlist", { productId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Added to wishlist",
        description: "Product has been added to your wishlist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from wishlist",
        description: "Product has been removed from your wishlist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove from wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleWishlistToggle = (productId: number, isInWishlist: boolean) => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to add products to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate(productId);
    } else {
      addToWishlistMutation.mutate(productId);
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters: Record<string, any>) => {
    console.log("Handling filter change:", newFilters);
    
    const updatedFilters = { ...newFilters };
    setFilters(updatedFilters);
    setCurrentPage(1);

    // Update URL with filter parameters
    const searchParams = new URLSearchParams();

    // Add search query if present
    if (updatedFilters.search)
      searchParams.set("search", updatedFilters.search);

    // Add sort option if present
    if (updatedFilters.sort) searchParams.set("sort", updatedFilters.sort);

    // Add sale filter if present
    if (updatedFilters.sale) searchParams.set("sale", "true");

    // Add new filter if present
    if (updatedFilters.isNew) searchParams.set("new", "true");

    // Add category filters if present
    if (updatedFilters.categoryId) {
      if (Array.isArray(updatedFilters.categoryId)) {
        updatedFilters.categoryId.forEach((id: number) => {
          searchParams.append("categoryId", id.toString());
        });
      } else {
        searchParams.set("categoryId", updatedFilters.categoryId.toString());
      }
    }

    // Add subcategory filters if present
    if (updatedFilters.subcategoryId) {
      if (Array.isArray(updatedFilters.subcategoryId)) {
        updatedFilters.subcategoryId.forEach((id: number) => {
          searchParams.append("subcategoryId", id.toString());
        });
      } else {
        searchParams.set("subcategoryId", updatedFilters.subcategoryId.toString());
      }
    }

    // Add detail category filters if present
    if (updatedFilters.detailCategoryId) {
      if (Array.isArray(updatedFilters.detailCategoryId)) {
        updatedFilters.detailCategoryId.forEach((id: number) => {
          searchParams.append("detailCategoryId", id.toString());
        });
      } else {
        searchParams.set("detailCategoryId", updatedFilters.detailCategoryId.toString());
      }
    }

    // Add price range if present
    if (updatedFilters.minPrice !== undefined)
      searchParams.set("minPrice", updatedFilters.minPrice.toString());
    if (updatedFilters.maxPrice !== undefined)
      searchParams.set("maxPrice", updatedFilters.maxPrice.toString());

    // Add size filters if present
    if (updatedFilters.size) {
      if (Array.isArray(updatedFilters.size)) {
        updatedFilters.size.forEach((size: string) => {
          searchParams.append("size", size);
        });
      } else {
        searchParams.set("size", updatedFilters.size);
      }
    }

    // Add color filters if present
    if (updatedFilters.color) {
      if (Array.isArray(updatedFilters.color)) {
        updatedFilters.color.forEach((color: string) => {
          searchParams.append("color", color);
        });
      } else {
        searchParams.set("color", updatedFilters.color);
      }
    }

    // Add gender filters if present
    if (updatedFilters.gender) {
      if (Array.isArray(updatedFilters.gender)) {
        updatedFilters.gender.forEach((gender: string) => {
          searchParams.append("gender", gender);
        });
      } else {
        searchParams.set("gender", updatedFilters.gender);
      }
    }

    // Add rating filter if present
    if (updatedFilters.minRating) {
      searchParams.set("minRating", updatedFilters.minRating.toString());
    }

    // Update URL without navigating
    const newUrl = searchParams.toString()
      ? `${window.location.pathname}?${searchParams.toString()}`
      : window.location.pathname;

    window.history.replaceState(null, "", newUrl);
    
    console.log("Updated filters:", updatedFilters);
    console.log("New URL:", newUrl);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 py-4 md:py-8">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <div className="mb-4 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {currentCategory?.category?.name || "All Products"}
            </h1>

            {currentCategory?.category?.description && (
              <p className="text-gray-600 text-sm md:text-base">
                {currentCategory.category.description}
              </p>
            )}

            {filters.search && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <p className="text-gray-600 text-sm md:text-base">
                  Search results for:{" "}
                  <span className="font-medium">"{filters.search}"</span>
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs"
                  onClick={() =>
                    handleFilterChange({ ...filters, search: undefined })
                  }
                >
                  Clear
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-4 md:gap-8">
            {/* Filters - Desktop */}
            <div className="hidden md:block w-64 flex-shrink-0">
              <ProductFilters
                onFilterChange={handleFilterChange}
                currentFilters={filters}
              />
            </div>

            {/* Products */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 md:mb-6 gap-3 sm:gap-4">
                <div className="flex items-center">
                  <Sheet
                    open={mobileFiltersOpen}
                    onOpenChange={(open) => {
                      console.log("Sheet onOpenChange called with:", open);
                      setMobileFiltersOpen(open);
                    }}
                  >
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        className="md:hidden mr-3 h-10"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log("Filter button clicked, opening sheet");
                          setMobileFiltersOpen(true);
                        }}
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters
                      </Button>
                    </SheetTrigger>
                    <SheetContent
                      side="left"
                      className="w-[300px] sm:w-[350px] z-[60]"
                      onPointerDownOutside={(e) => {
                        e.preventDefault();
                      }}
                      onInteractOutside={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <div className="py-4 h-full overflow-auto">
                        <ProductFilters
                          onFilterChange={handleFilterChange}
                          currentFilters={filters}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>

                  <div className="text-sm text-gray-500">
                    Showing {totalProducts} products
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2">
                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant={isGridView ? "default" : "outline"}
                      size="icon"
                      onClick={() => {
                        setIsGridView(true);
                        setViewMode("grid");
                      }}
                      title="Grid view"
                      className="h-10 w-10"
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </Button>

                    <Button
                      variant={!isGridView ? "default" : "outline"}
                      size="icon"
                      onClick={() => {
                        setIsGridView(false);
                        setViewMode("list");
                      }}
                      title="List view"
                      className="h-10 w-10"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Clear Filters Button (optional, can be managed by ProductFilters) */}
                  {/* {Object.keys(filters).length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleFilterChange({})}
                      className="h-10 px-3"
                    >
                      <X className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Clear Filters</span>
                      <span className="sm:hidden">Clear</span>
                    </Button>
                  )} */}
                </div>
              </div>

              {/* Products Grid/List */}
              {productsLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : currentProducts && currentProducts.length > 0 ? (
                <div
                  className={
                    isGridView
                      ? "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6"
                      : "space-y-4 md:space-y-6"
                  }
                >
                  {currentProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isInWishlist={wishlistProductIds.includes(product.id)}
                      onToggleWishlist={(productId) => {
                        handleWishlistToggle(
                          productId,
                          wishlistProductIds.includes(productId),
                        );
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 md:py-16 bg-gray-50 rounded-lg">
                  <p className="text-gray-500 text-base md:text-lg">
                    No products found matching your criteria.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => handleFilterChange({})}
                    className="mt-3 h-10"
                  >
                    Clear all filters
                  </Button>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-6 md:mt-8">
                  <div className="flex items-center space-x-1 md:space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => handlePageChange(currentPage - 1)}
                      className="h-10 px-3 md:px-4"
                    >
                      <span className="hidden sm:inline">Previous</span>
                      <span className="sm:hidden">Prev</span>
                    </Button>

                    {/* Show limited page numbers on mobile */}
                    {totalPages <= 5 ? (
                      Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (page) => (
                          <Button
                            key={page}
                            size="sm"
                            variant={
                              currentPage === page ? "default" : "outline"
                            }
                            onClick={() => handlePageChange(page)}
                            className="h-10 w-10"
                          >
                            {page}
                          </Button>
                        ),
                      )
                    ) : (
                      <>
                        {/* Mobile: Show current page context */}
                        {currentPage > 2 && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePageChange(1)}
                              className="h-10 w-10"
                            >
                              1
                            </Button>
                            {currentPage > 3 && (
                              <span className="px-1">...</span>
                            )}
                          </>
                        )}

                        {/* Current page and neighbors */}
                        {[
                          Math.max(1, currentPage - 1),
                          currentPage,
                          Math.min(totalPages, currentPage + 1),
                        ]
                          .filter(
                            (page, index, array) =>
                              array.indexOf(page) === index &&
                              page >= 1 &&
                              page <= totalPages,
                          )
                          .map((page) => (
                            <Button
                              key={page}
                              size="sm"
                              variant={
                                currentPage === page ? "default" : "outline"
                              }
                              onClick={() => handlePageChange(page)}
                              className="h-10 w-10"
                            >
                              {page}
                            </Button>
                          ))}

                        {currentPage < totalPages - 1 && (
                          <>
                            {currentPage < totalPages - 2 && (
                              <span className="px-1">...</span>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePageChange(totalPages)}
                              className="h-10 w-10"
                            >
                              {totalPages}
                            </Button>
                          </>
                        )}
                      </>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => handlePageChange(currentPage + 1)}
                      className="h-10 px-3 md:px-4"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <span className="sm:hidden">Next</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* <Footer /> */}
    </div>
  );
};

export default ProductsPage;