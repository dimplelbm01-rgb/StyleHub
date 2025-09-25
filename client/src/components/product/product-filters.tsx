import React, { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { debounce } from "@/lib/utils";
import { Category } from "@shared/schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Star } from "lucide-react";
import { useProductFilters } from "@/hooks/use-product-settings-public";
import { useRegional } from "@/contexts/regional-context";

type ProductFiltersProps = {
  onFilterChange: (filters: Record<string, any>) => void;
  currentFilters: Record<string, any>;
};

const ProductFilters: React.FC<ProductFiltersProps> = ({
  onFilterChange,
  currentFilters,
}) => {
  const [location, setLocation] = useLocation();
  const [_, params] = useRoute("/category/:slug");
  const categorySlug = params?.slug;

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<number[]>(
    [],
  );
  const [selectedDetailCategories, setSelectedDetailCategories] = useState<
    number[]
  >([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedMinRating, setSelectedMinRating] = useState<number>(0);
  const [selectedDiscountRange, setSelectedDiscountRange] =
    useState<string>("");

  const [sortOption, setSortOption] = useState<string>("newest");
  const [isOnSale, setIsOnSale] = useState<boolean>(false);
  const [isNewArrival, setIsNewArrival] = useState<boolean>(false);
  const [hasDiscount, setHasDiscount] = useState<boolean>(false);

  // Fetch categories
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Fetch subcategories for selected categories or all subcategories if none selected
  const { data: subcategories } = useQuery<Category[]>({
    queryKey: ["/api/categories/subcategories", selectedCategories],
    queryFn: async () => {
      if (selectedCategories.length === 0) {
        // If no categories selected, fetch all subcategories from all categories
        const categoriesResponse = await fetch(`/api/categories`);
        if (categoriesResponse.ok) {
          const categories = await categoriesResponse.json();
          const allSubcategories = [];

          for (const category of categories.filter((c) => !c.parentId)) {
            const subcategoriesResponse = await fetch(
              `/api/categories/${category.id}/subcategories`,
            );
            if (subcategoriesResponse.ok) {
              const subcategories = await subcategoriesResponse.json();
              allSubcategories.push(...subcategories);
            }
          }
          return allSubcategories;
        }
        return [];
      }

      // If categories are selected, fetch only their subcategories
      const allSubcategories = [];
      for (const categoryId of selectedCategories) {
        const response = await fetch(
          `/api/categories/${categoryId}/subcategories`,
        );
        if (response.ok) {
          const data = await response.json();
          allSubcategories.push(...data);
        }
      }
      return allSubcategories;
    },
    enabled: true, // Always enabled now
  });

  // Fetch detail categories based on selection state
  const { data: detailCategories } = useQuery<Category[]>({
    queryKey: [
      "/api/detail-categories",
      selectedSubcategories,
      selectedCategories,
    ],
    queryFn: async () => {
      // If categories are selected but no subcategories, don't fetch detail categories
      if (selectedCategories.length > 0 && selectedSubcategories.length === 0) {
        return [];
      }

      // If subcategories are selected, fetch only their detail categories
      if (selectedSubcategories.length > 0) {
        const allDetailCategories = [];
        for (const subcategoryId of selectedSubcategories) {
          const response = await fetch(
            `/api/subcategories/${subcategoryId}/detail-categories`,
          );
          if (response.ok) {
            const data = await response.json();
            allDetailCategories.push(...data);
          }
        }
        return allDetailCategories;
      }

      // If no categories AND no subcategories selected, fetch all detail categories
      if (
        selectedCategories.length === 0 &&
        selectedSubcategories.length === 0
      ) {
        const subcategoriesResponse = await fetch(`/api/categories`);
        if (subcategoriesResponse.ok) {
          const categories = await subcategoriesResponse.json();
          const allDetailCategories = [];

          // First get all subcategories from all categories
          for (const category of categories.filter((c: any) => !c.parentId)) {
            const subcategoriesResponse = await fetch(
              `/api/categories/${category.id}/subcategories`,
            );
            if (subcategoriesResponse.ok) {
              const subcategories = await subcategoriesResponse.json();

              // Then get detail categories from all subcategories
              for (const subcategory of subcategories) {
                const detailCategoriesResponse = await fetch(
                  `/api/subcategories/${subcategory.id}/detail-categories`,
                );
                if (detailCategoriesResponse.ok) {
                  const detailCategories =
                    await detailCategoriesResponse.json();
                  allDetailCategories.push(...detailCategories);
                }
              }
            }
          }
          return allDetailCategories;
        }
      }

      return [];
    },
    enabled: true,
  });

  // Initialize filters from URL or currentFilters
  useEffect(() => {
    if (
      currentFilters.minPrice !== undefined &&
      currentFilters.maxPrice !== undefined
    ) {
      setPriceRange([currentFilters.minPrice, currentFilters.maxPrice]);
    }

    if (currentFilters.categoryId) {
      setSelectedCategories(
        Array.isArray(currentFilters.categoryId)
          ? currentFilters.categoryId
          : [currentFilters.categoryId],
      );
    }

    if (currentFilters.size) {
      setSelectedSizes(
        Array.isArray(currentFilters.size)
          ? currentFilters.size
          : [currentFilters.size],
      );
    }

    if (currentFilters.color) {
      setSelectedColors(
        Array.isArray(currentFilters.color)
          ? currentFilters.color
          : [currentFilters.color],
      );
    }

    if (currentFilters.gender) {
      setSelectedGenders(
        Array.isArray(currentFilters.gender)
          ? currentFilters.gender
          : [currentFilters.gender],
      );
    }

    if (currentFilters.minRating !== undefined) {
      setSelectedMinRating(currentFilters.minRating);
    }

    if (currentFilters.sort) {
      setSortOption(currentFilters.sort);
    }

    // Set sale filter
    setIsOnSale(currentFilters.sale === true);

    // Set new arrivals filter
    setIsNewArrival(currentFilters.isNew === true);

    // Set discount filter
    setHasDiscount(currentFilters.discount === true);

    // Set subcategory and detail category filters
    setSelectedSubcategories(
      Array.isArray(currentFilters.subcategoryId)
        ? currentFilters.subcategoryId
        : currentFilters.subcategoryId
          ? [currentFilters.subcategoryId]
          : [],
    );

    setSelectedDetailCategories(
      Array.isArray(currentFilters.detailCategoryId)
        ? currentFilters.detailCategoryId
        : currentFilters.detailCategoryId
          ? [currentFilters.detailCategoryId]
          : [],
    );

    // Reset state when filters are cleared externally
    if (Object.keys(currentFilters).length === 0) {
      setPriceRange([0, 10000]);
      setSelectedCategories([]);
      setSelectedSubcategories([]);
      setSelectedDetailCategories([]);
      setSelectedSizes([]);
      setSelectedColors([]);
      setSelectedGenders([]);
      setSelectedMinRating(0);
      setSortOption("newest");
      setIsOnSale(false);
      setIsNewArrival(false);
      setHasDiscount(false);
    }
  }, [currentFilters]);

  // If route is /category/:slug, find and set the category hierarchy
  useEffect(() => {
    const findCategoryHierarchy = async () => {
      if (categorySlug && categories) {
        // First, try to find a main category
        const mainCategory = categories.find((c) => c.slug === categorySlug);
        if (mainCategory) {
          setSelectedCategories([mainCategory.id]);
          updateFilters({ categoryId: [mainCategory.id] });
          return;
        }

        // If not found in main categories, search in subcategories
        for (const category of categories) {
          try {
            const subcategoriesResponse = await fetch(
              `/api/categories/${category.id}/subcategories`,
            );
            if (subcategoriesResponse.ok) {
              const subcategories = await subcategoriesResponse.json();
              const subcategory = subcategories.find(
                (s: any) => s.slug === categorySlug,
              );

              if (subcategory) {
                setSelectedCategories([category.id]);
                setSelectedSubcategories([subcategory.id]);
                updateFilters({
                  categoryId: [category.id],
                  subcategoryId: [subcategory.id],
                });
                return;
              }

              // Search in detail categories (third level)
              for (const subcategory of subcategories) {
                try {
                  const detailCategoriesResponse = await fetch(
                    `/api/subcategories/${subcategory.id}/detail-categories`,
                  );
                  if (detailCategoriesResponse.ok) {
                    const detailCategories =
                      await detailCategoriesResponse.json();
                    const detailCategory = detailCategories.find(
                      (d: any) => d.slug === categorySlug,
                    );

                    if (detailCategory) {
                      setSelectedCategories([category.id]);
                      setSelectedSubcategories([subcategory.id]);
                      setSelectedDetailCategories([detailCategory.id]);
                      updateFilters({
                        categoryId: [category.id],
                        subcategoryId: [subcategory.id],
                        detailCategoryId: [detailCategory.id],
                      });
                      return;
                    }
                  }
                } catch (error) {
                  console.error("Error fetching detail categories:", error);
                }
              }
            }
          } catch (error) {
            console.error("Error fetching subcategories:", error);
          }
        }
      }
    };

    findCategoryHierarchy();
  }, [categorySlug, categories]);

  const updateFilters = debounce((newFilters: Record<string, any>) => {
    onFilterChange({
      ...currentFilters,
      ...newFilters,
    });
  }, 300);

  const handleCategoryChange = (categoryId: number, checked: boolean) => {
    let newSelectedCategories;

    if (checked) {
      newSelectedCategories = [...selectedCategories, categoryId];
    } else {
      newSelectedCategories = selectedCategories.filter(
        (id) => id !== categoryId,
      );
    }

    setSelectedCategories(newSelectedCategories);

    // Update filters with new categories
    updateFilters({
      categoryId:
        newSelectedCategories.length > 0 ? newSelectedCategories : undefined,
    });
  };

  const handleSubcategoryChange = (subcategoryId: number, checked: boolean) => {
    let newSelectedSubcategories;

    if (checked) {
      newSelectedSubcategories = [...selectedSubcategories, subcategoryId];
    } else {
      newSelectedSubcategories = selectedSubcategories.filter(
        (id) => id !== subcategoryId,
      );
    }

    setSelectedSubcategories(newSelectedSubcategories);

    // Update filters with new subcategories
    updateFilters({
      subcategoryId:
        newSelectedSubcategories.length > 0
          ? newSelectedSubcategories
          : undefined,
    });
  };

  const handleDetailCategoryChange = (
    detailCategoryId: number,
    checked: boolean,
  ) => {
    let newSelectedDetailCategories;

    if (checked) {
      newSelectedDetailCategories = [
        ...selectedDetailCategories,
        detailCategoryId,
      ];
    } else {
      newSelectedDetailCategories = selectedDetailCategories.filter(
        (id) => id !== detailCategoryId,
      );
    }

    setSelectedDetailCategories(newSelectedDetailCategories);
    updateFilters({
      detailCategoryId:
        newSelectedDetailCategories.length > 0
          ? newSelectedDetailCategories
          : undefined,
    });
  };

  const handleSizeChange = (size: string, checked: boolean) => {
    let newSelectedSizes;

    if (checked) {
      newSelectedSizes = [...selectedSizes, size];
    } else {
      newSelectedSizes = selectedSizes.filter((s) => s !== size);
    }

    setSelectedSizes(newSelectedSizes);
    updateFilters({
      size: newSelectedSizes.length > 0 ? newSelectedSizes : undefined,
    });
  };

  const handleColorChange = (color: string, checked: boolean) => {
    let newSelectedColors;

    if (checked) {
      newSelectedColors = [...selectedColors, color];
    } else {
      newSelectedColors = selectedColors.filter((c) => c !== color);
    }

    setSelectedColors(newSelectedColors);
    updateFilters({
      color: newSelectedColors.length > 0 ? newSelectedColors : undefined,
    });
  };

  const handleGenderChange = (gender: string, checked: boolean) => {
    let newSelectedGenders;

    if (checked) {
      newSelectedGenders = [...selectedGenders, gender];
    } else {
      newSelectedGenders = selectedGenders.filter((g) => g !== gender);
    }

    setSelectedGenders(newSelectedGenders);
    updateFilters({
      gender: newSelectedGenders.length > 0 ? newSelectedGenders : undefined,
    });
  };

  const handlePriceChange = (value: number[]) => {
    setPriceRange([value[0], value[1]]);
    // Use a longer debounce for price changes to prevent excessive API calls
    const debouncedPriceUpdate = debounce(
      (minPrice: number, maxPrice: number) => {
        onFilterChange({
          ...currentFilters,
          minPrice,
          maxPrice,
        });
      },
      800,
    );

    debouncedPriceUpdate(value[0], value[1]);
  };

  const handleSortChange = (value: string) => {
    setSortOption(value);
    updateFilters({ sort: value });
  };

  const handleSaleChange = (checked: boolean) => {
    setIsOnSale(checked);
    updateFilters({ sale: checked || undefined });
  };

  const handleNewArrivalsChange = (checked: boolean) => {
    setIsNewArrival(checked);
    updateFilters({ isNew: checked || undefined });
  };

  const handleDiscountChange = (checked: boolean) => {
    setHasDiscount(checked);
    updateFilters({ discount: checked || undefined });
  };

  const handleRatingChange = (rating: number) => {
    setSelectedMinRating(rating);
    updateFilters({ minRating: rating > 0 ? rating : undefined });
  };

  const handleReset = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setPriceRange([0, 10000]);
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setSelectedDetailCategories([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedGenders([]);
    setSelectedMinRating(0);
    setSelectedDiscountRange("");

    setSortOption("newest");
    setIsOnSale(false);
    setIsNewArrival(false);
    setHasDiscount(false);

    // Reset URL without category params if on category page
    if (categorySlug) {
      setLocation("/products");
    } else {
      onFilterChange({});
    }
  };

  // Fetch available sizes dynamically from products based on current filters
  const { data: availableSizes } = useQuery<string[]>({
    queryKey: [
      "/api/available-sizes",
      selectedCategories,
      selectedSubcategories,
      selectedDetailCategories,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();

      // Add category filters to get sizes for current selection
      if (selectedCategories.length > 0) {
        selectedCategories.forEach((id) =>
          params.append("categoryId", id.toString()),
        );
      }
      if (selectedSubcategories.length > 0) {
        selectedSubcategories.forEach((id) =>
          params.append("subcategoryId", id.toString()),
        );
      }
      if (selectedDetailCategories.length > 0) {
        selectedDetailCategories.forEach((id) =>
          params.append("detailCategoryId", id.toString()),
        );
      }

      const response = await fetch(`/api/available-sizes?${params.toString()}`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    },
    enabled: true,
  });

  // Fetch available discount ranges dynamically from products
  const { data: availableDiscountRanges } = useQuery<
    { label: string; min: number; max: number }[]
  >({
    queryKey: ["/api/available-discounts"],
    queryFn: async () => {
      const response = await fetch("/api/available-discounts");
      if (response.ok) {
        return await response.json();
      }
      return [];
    },
    enabled: true,
  });

  const sizes = availableSizes || [];
  const colors = [
    { name: "Black", value: "black" },
    { name: "White", value: "white" },
    { name: "Red", value: "red" },
    { name: "Blue", value: "blue" },
    { name: "Green", value: "green" },
    { name: "Yellow", value: "yellow" },
    { name: "Pink", value: "pink" },
    { name: "Purple", value: "purple" },
  ];

  const {
    enableCategoryFiltering,
    enableBrandFiltering,
    enableColorFiltering,
    enableSizeFiltering,
    enablePriceRangeFilter,
  } = useProductFilters();

  return (
    <div className="space-y-6 p-4 md:p-0">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Filters</h3>
        <button
          onClick={handleReset}
          className="text-sm text-primary hover:underline"
        >
          Reset All
        </button>
      </div>

      <Accordion
        type="multiple"
        defaultValue={[
          "categories",
          "subcategories",
          "detail-categories",
          "price",
          "rating",
          "size",
          "color",
          "sort",
          "product_type",
        ]}
      >
        {/* Gender - Show for shoes and accessories categories */}
        {(categorySlug === "shoes" || categorySlug === "accessories") && (
          <AccordionItem value="gender">
            <AccordionTrigger>Gender</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {["Men", "Women", "Kids"].map((gender) => (
                  <div key={gender} className="flex items-center">
                    <Checkbox
                      id={`gender-${gender}`}
                      checked={selectedGenders.includes(gender)}
                      onCheckedChange={(checked) =>
                        handleGenderChange(gender, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`gender-${gender}`}
                      className="ml-2 text-sm font-normal cursor-pointer"
                    >
                      {gender}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Special Filters */}
        <AccordionItem value="product_type">
          <AccordionTrigger>Product Type</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              <div className="flex items-center">
                <Checkbox
                  id="filter-sale"
                  checked={isOnSale}
                  onCheckedChange={(checked) =>
                    handleSaleChange(checked as boolean)
                  }
                />
                <Label
                  htmlFor="filter-sale"
                  className="ml-2 text-sm font-normal cursor-pointer flex items-center"
                >
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                    SALE
                  </span>
                  <span className="ml-2">On Sale</span>
                </Label>
              </div>

              <div className="flex items-center">
                <Checkbox
                  id="filter-new"
                  checked={isNewArrival}
                  onCheckedChange={(checked) =>
                    handleNewArrivalsChange(checked as boolean)
                  }
                />
                <Label
                  htmlFor="filter-new"
                  className="ml-2 text-sm font-normal cursor-pointer flex items-center"
                >
                  <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                    NEW
                  </span>
                  <span className="ml-2">New Arrivals</span>
                </Label>
              </div>

              <div className="flex items-center">
                <Checkbox
                  id="filter-discount"
                  checked={hasDiscount}
                  onCheckedChange={(checked) =>
                    handleDiscountChange(checked as boolean)
                  }
                />
                <Label
                  htmlFor="filter-discount"
                  className="ml-2 text-sm font-normal cursor-pointer flex items-center"
                >
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                    %
                  </span>
                  <span className="ml-2">Discounted Items</span>
                </Label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Discount Ranges - Separate dropdown */}
        {availableDiscountRanges && availableDiscountRanges.length > 0 && (
          <AccordionItem value="discount_ranges">
            <AccordionTrigger>Discount Amount</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                <RadioGroup
                  value={selectedDiscountRange}
                  onValueChange={(value) => {
                    setSelectedDiscountRange(value);
                    // Parse discount range if selected
                    let discountRange = undefined;
                    if (value && availableDiscountRanges) {
                      const range = availableDiscountRanges.find(
                        (r) => r.label === value,
                      );
                      if (range) {
                        discountRange = { min: range.min, max: range.max };
                      }
                    }
                    updateFilters({ discountRange });
                  }}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="" id="discount-all" />
                    <Label
                      htmlFor="discount-all"
                      className="text-sm font-normal cursor-pointer"
                    >
                      All Discounts
                    </Label>
                  </div>
                  {availableDiscountRanges.map((range) => (
                    <div
                      key={range.label}
                      className="flex items-center space-x-2"
                    >
                      <RadioGroupItem
                        value={range.label}
                        id={`discount-${range.label}`}
                      />
                      <Label
                        htmlFor={`discount-${range.label}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {range.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Categories */}
        {enableCategoryFiltering && (
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {categories
                  ?.filter((c) => !c.parentId)
                  .map((category) => (
                    <div key={category.id} className="flex items-center">
                      <Checkbox
                        id={`category-${category.id}`}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) =>
                          handleCategoryChange(category.id, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={`category-${category.id}`}
                        className="ml-2 text-sm font-normal cursor-pointer"
                      >
                        {category.name}
                      </Label>
                    </div>
                  ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Subcategories */}
        {subcategories && subcategories.length > 0 && (
          <AccordionItem value="subcategories">
            <AccordionTrigger>Subcategories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {subcategories.map((subcategory) => (
                  <div
                    key={subcategory.id}
                    className="flex items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      id={`subcategory-${subcategory.id}`}
                      checked={selectedSubcategories.includes(subcategory.id)}
                      onCheckedChange={(checked) =>
                        handleSubcategoryChange(
                          subcategory.id,
                          checked as boolean,
                        )
                      }
                    />
                    <Label
                      htmlFor={`subcategory-${subcategory.id}`}
                      className="ml-2 text-sm font-normal cursor-pointer"
                    >
                      {subcategory.name}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Detail Categories */}
        {detailCategories && detailCategories.length > 0 && (
          <AccordionItem value="detail-categories">
            <AccordionTrigger>Detail Categories</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2">
                {detailCategories.map((detailCategory) => (
                  <div key={detailCategory.id} className="flex items-center">
                    <Checkbox
                      id={`detail-category-${detailCategory.id}`}
                      checked={selectedDetailCategories.includes(
                        detailCategory.id,
                      )}
                      onCheckedChange={(checked) =>
                        handleDetailCategoryChange(
                          detailCategory.id,
                          checked as boolean,
                        )
                      }
                    />
                    <Label
                      htmlFor={`detail-category-${detailCategory.id}`}
                      className="ml-2 text-sm font-normal cursor-pointer"
                    >
                      {detailCategory.name}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Price Range */}
        {enablePriceRangeFilter && (
          <AccordionItem value="price">
            <AccordionTrigger>Price Range</AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                <Slider
                  defaultValue={[0, 10000]}
                  value={priceRange}
                  min={0}
                  max={10000}
                  step={10}
                  onValueChange={handlePriceChange}
                />
                <div className="flex justify-between text-sm">
                  <span>₹{priceRange[0]}</span>
                  <span>₹{priceRange[1]}</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Rating Filter */}
        <AccordionItem value="rating">
          <AccordionTrigger>Customer Rating</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3">
              {[4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center space-x-2">
                  <Checkbox
                    id={`rating-${rating}`}
                    checked={selectedMinRating === rating}
                    onCheckedChange={(checked) =>
                      handleRatingChange(checked ? rating : 0)
                    }
                  />
                  <Label
                    htmlFor={`rating-${rating}`}
                    className="flex items-center cursor-pointer"
                  >
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm">& up</span>
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Sizes */}
        {enableSizeFiltering && (
          <AccordionItem value="size">
            <AccordionTrigger>Size</AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-3 gap-2">
                {sizes.map((size) => (
                  <div
                    key={size}
                    className="flex items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      id={`size-${size}`}
                      checked={selectedSizes.includes(size)}
                      onCheckedChange={(checked) =>
                        handleSizeChange(size, checked as boolean)
                      }
                    />
                    <Label
                      htmlFor={`size-${size}`}
                      className="ml-2 text-sm font-normal cursor-pointer"
                    >
                      {size}
                    </Label>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Colors */}
        {enableColorFiltering && (
          <AccordionItem value="color">
            <AccordionTrigger>Color</AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 gap-2">
                {colors.map((color) => (
                  <div
                    key={color.value}
                    className="flex items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      id={`color-${color.value}`}
                      checked={selectedColors.includes(color.value)}
                      onCheckedChange={(checked) =>
                        handleColorChange(color.value, checked as boolean)
                      }
                    />
                    <div className="flex items-center ml-2">
                      <div
                        className="w-4 h-4 rounded-full mr-2"
                        style={{ backgroundColor: color.value }}
                      />
                      <Label
                        htmlFor={`color-${color.value}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {color.name}
                      </Label>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Sort By */}
        <AccordionItem value="sort">
          <AccordionTrigger>Sort By</AccordionTrigger>
          <AccordionContent>
            <RadioGroup value={sortOption} onValueChange={handleSortChange}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="newest" id="sort-newest" />
                <Label htmlFor="sort-newest">Newest</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="price_asc" id="sort-price-asc" />
                <Label htmlFor="sort-price-asc">Price: Low to High</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="price_desc" id="sort-price-desc" />
                <Label htmlFor="sort-price-desc">Price: High to Low</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="rating" id="sort-rating" />
                <Label htmlFor="sort-rating">Customer Rating</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="name_asc" id="sort-name-asc" />
                <Label htmlFor="sort-name-asc">Name: A to Z</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="name_desc" id="sort-name-desc" />
                <Label htmlFor="sort-name-desc">Name: Z to A</Label>
              </div>
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default ProductFilters;