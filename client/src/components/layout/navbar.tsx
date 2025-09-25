import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import BrowserTranslateErrorCatcher, { LanguageSwitcher } from "@/components/traslater";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import {
  Heart,
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
  Globe,
  Truck,
} from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SearchAutocomplete } from "@/components/ui/search-autocomplete";
import { getQueryFn } from "@/lib/queryClient";
import { Cart } from "@/lib/types";
import { CategoryWithSub } from "@/lib/types";
import MobileUserDrawer from "@/components/layout/mobile-user-drawer";
import { useRegional } from "@/contexts/regional-context";

const Navbar = () => {
  const [location, setLocation] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();
  const { t } = useTranslation();
  const { formatCurrency } = useRegional();
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);

  // Debug logging for hover state
  React.useEffect(() => {
    console.log("Hovered category changed:", hoveredCategory);
  }, [hoveredCategory]);
  const [hoveredSubcategory, setHoveredSubcategory] = useState<number | null>(
    null,
  );
  const [hoveredDetailCategory, setHoveredDetailCategory] = useState<
    number | null
  >(null);

  // Sync search query with URL parameters
  React.useEffect(() => {
    const searchParams = new URLSearchParams(location.split("?")[1] || "");
    const urlSearch = searchParams.get("search");
    if (urlSearch && urlSearch !== searchQuery) {
      setSearchQuery(urlSearch);
    } else if (!urlSearch && searchQuery && location.includes("/products")) {
      setSearchQuery("");
    }
  }, [location]);

  // Fetch categories with hierarchy for mega menu
  const { data: categories } = useQuery<CategoryWithSub[]>({
    queryKey: ["/api/categories?withHierarchy=true"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch subcategories for hovered category dynamically
  const { data: hoveredCategoryData } = useQuery<any>({
    queryKey: [`/api/categories/${hoveredCategory}/subcategories`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!hoveredCategory,
    staleTime: 5 * 60 * 1000,
  });

  // Debug logging for categories
  React.useEffect(() => {
    console.log("Categories loaded:", categories);
    if (categories) {
      categories.forEach((cat) => {
        console.log(
          `Category ${cat.name}:`,
          cat.subcategories?.length || 0,
          "subcategories",
        );
      });
    }
  }, [categories]);

  React.useEffect(() => {
    if (hoveredCategory && hoveredCategoryData) {
      console.log(
        `Hovered category ${hoveredCategory} data:`,
        hoveredCategoryData,
      );
    }
  }, [hoveredCategory, hoveredCategoryData]);

  // Fetch cart
  const { data: cart } = useQuery<Cart>({
    queryKey: ["/api/cart"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const cartItemsCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;
  const cartTotal =
    cart?.items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0,
    ) || 0;

  const performSearch = (query: string) => {
    if (query.trim()) {
      setLocation(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      setLocation("/products");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performSearch(searchQuery);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setLocation("/products");
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };



  // Check if current page is admin or vendor dashboard
  const isAdminOrVendorPage = location.startsWith('/admin') || location.startsWith('/vendor');

  return (
    <>
      {/* Mobile Header - Only drawer and cart for user pages */}
      {!isAdminOrVendorPage && (
        <>
          <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 h-14">
              <MobileUserDrawer />
              <Link href="/cart" className="relative flex items-center">
                <span className="relative">
                  <ShoppingBag className="h-5 w-5" />
                  {cartItemsCount > 0 && (
                    <Badge
                      variant="default"
                      className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 bg-primary text-primary-foreground text-xs"
                    >
                      {cartItemsCount}
                    </Badge>
                  )}
                </span>
              </Link>
            </div>
          </div>

          {/* Mobile spacer */}
          <div className="md:hidden h-14"></div>
        </>
      )}

      {/* Desktop Header */}
      <header className="hidden md:block bg-white shadow-sm sticky top-0 z-50">
        {/* Top bar with auth and wishlist */}
        <div className="bg-primary py-2 px-4">
          <div className="container mx-auto flex justify-between items-center">
            <p className="text-xs md:text-sm text-white truncate">
              Free shipping on orders over ₹50
            </p>
            <div className="flex space-x-2 md:space-x-4 text-xs md:text-sm text-white">
              {!user ? (
                <>
                  <Link href="/auth" className="underline whitespace-nowrap">
                    Login
                  </Link>
                  <Link href="/auth" className="underline whitespace-nowrap">
                    Register
                  </Link>
                </>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger className="underline flex items-center text-white">
                    <span className="hidden sm:inline">Hi, </span>
                    <span className="truncate max-w-20 sm:max-w-none">
                      {user.firstName || user.username}
                    </span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href="/account">My Account</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders">My Orders</Link>
                    </DropdownMenuItem>
                    {user.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin/dashboard">Admin Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    {user.role === "vendor" && (
                      <DropdownMenuItem asChild>
                        <Link href="/vendor/dashboard">Vendor Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={handleLogout}>
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <Link
                href="/wishlist"
                className="underline flex items-center whitespace-nowrap"
              >
                <Heart className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                <span className="hidden sm:inline">Wishlist</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main header with logo, search and cart */}
        <div className="container mx-auto py-2 md:py-4 px-4">

          {/* Desktop layout */}
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                href="/"
                className="text-2xl font-bold text-[#d50532] flex items-center gap-2"
              >
                {config?.siteLogo ? (
                  <img
                    src={config.siteLogo}
                    className="h-10 w-50 object-contain"
                  />
                ) : (
                  <span className="text-2xl font-bold text-primary">
                    {config?.siteName || "StyleHub"}
                    <span className="text-primary"></span>
                  </span>
                )}
              </Link>
            </div>

            <SearchAutocomplete
              onSearch={performSearch}
              placeholder="Search for products..."
              className="w-1/2"
              initialValue={searchQuery}
            />

            <div className="flex items-center space-x-6">
              <div key='uniqueKey'><BrowserTranslateErrorCatcher>
 <LanguageSwitcher />
</BrowserTranslateErrorCatcher></div>
              <Link href="/cart" className="relative flex items-center">
                <span className="relative">
                  <ShoppingBag className="h-6 w-6" />
                  {cartItemsCount > 0 && (
                    <Badge
                      variant="default"
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground"
                    >
                      {cartItemsCount}
                    </Badge>
                  )}
                </span>
                {cartTotal > 0 && (
                  <span className="ml-2">{formatCurrency(cartTotal)}</span>
                )}
              </Link>
              <Link
                href={user ? "/account" : "/auth"}
                className="flex items-center"
              >
                <User className="h-5 w-5 mr-2" />
                <span>{user ? t('nav.account') : t('nav.login')}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="bg-white border-t border-neutral- ">
        <div className="container mx-auto">
          <ul className="flex overflow-x-auto">
            {categories?.map((category) => (
              <li
                key={category.id}
                className="category-item relative py-4 px-4 hover:bg-neutral-100"
                onMouseEnter={() => {
                  console.log(
                    "Mouse entered category:",
                    category.id,
                    category.name,
                  );
                  setHoveredCategory(category.id);
                }}
                onMouseLeave={() => {
                  console.log("Mouse left category:", category.id);
                  setHoveredCategory(null);
                }}
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/category/${category.slug}`}
                    className="flex items-center whitespace-nowrap font-medium hover:text-primary transition-colors cursor-pointer"
                    onClick={() => setHoveredCategory(null)}
                  >
                    {category.name}
                  </Link>
                  {category.subcategories &&
                    category.subcategories.length > 0 && (
                      <ChevronDown className="ml-1 h-4 w-4 text-gray-400" />
                    )}
                </div>

                {category.subcategories &&
                  category.subcategories.length > 0 &&
                  hoveredCategory === category.id && (
                    <div
                      className="fixed top-[165px] left-[0px] right-[0px] bg-white shadow-2xl border border-gray-200 z-[9999]"
                      style={{ width: "100vw" }}
                      onMouseEnter={() =>
                        console.log(
                          `Rendering mega menu for category ${category.id} (${category.name}) with ${category.subcategories?.length} subcategories`,
                        )
                      }
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <div className="max-w-7xl mx-auto px-8 py-10">
                        <div className="grid grid-cols-6 gap-x-8 gap-y-6">
                          {category.subcategories.map(
                            (subcat: any, index: number) => (
                              <div key={subcat.id} className="space-y-4">
                                {/* Subcategory Header */}
                                <div className="border-b border-pink-200 pb-3">
                                  <Link
                                    href={`/category/${subcat.slug}`}
                                    className="font-bold text-pink-600 text-sm uppercase tracking-wider hover:text-pink-700 transition-colors block"
                                    onClick={() => setHoveredCategory(null)}
                                  >
                                    {subcat.name}
                                  </Link>
                                </div>

                                {/* Detail Categories */}
                                <div className="space-y-3">
                                  {subcat.subcategories &&
                                    subcat.subcategories.length > 0 ? (
                                    subcat.subcategories.map(
                                      (detailCat: any) => (
                                        <Link
                                          key={detailCat.id}
                                          href={`/category/${detailCat.slug}`}
                                          className="block text-sm text-gray-800 hover:text-[#d50532] transition-colors py-1 font-medium"
                                          onClick={() =>
                                            setHoveredCategory(null)
                                          }
                                        >
                                          {detailCat.name}
                                        </Link>
                                      ),
                                    )
                                  ) : (
                                    <>
                                      <Link
                                        href={`/category/${subcat.slug}`}
                                        className="block text-sm text-gray-800 hover:text-[#d50532] transition-colors py-1 font-medium"
                                        onClick={() => setHoveredCategory(null)}
                                      >
                                        All {subcat.name}
                                      </Link>
                                    </>
                                  )}
                                </div>
                              </div>
                            ),
                          )}

                          {/* Fill remaining columns with featured content */}
                          {/* {Array.from({
                            length: Math.max(
                              0,
                              6 - category.subcategories.length,
                            ),
                          }).map((_, index) => (
                            <div
                              key={`featured-${index}`}
                              className="space-y-4"
                            >
                              <div className="border-b border-pink-200 pb-3">
                                <span className="font-bold text-pink-600 text-sm uppercase tracking-wider block">
                                  Featured
                                </span>
                              </div>
                              <div className="space-y-3">
                                <Link
                                  href={`/products?categoryId=${category.id}&featured=true`}
                                  className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
                                  onClick={() => setHoveredCategory(null)}
                                >
                                  Best Sellers
                                </Link>
                                <Link
                                  href={`/products?categoryId=${category.id}&new=true`}
                                  className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
                                  onClick={() => setHoveredCategory(null)}
                                >
                                  New Arrivals
                                </Link>
                                <Link
                                  href={`/products?categoryId=${category.id}&sale=true`}
                                  className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
                                  onClick={() => setHoveredCategory(null)}
                                >
                                  Sale
                                </Link>
                              </div>
                            </div>
                          ))} */}
                        </div>
                      </div>
                    </div>
                  )}
              </li>
            ))}
            {/* <li className="py-4 px-4 hover:bg-neutral-100 cursor-pointer">
              <Link
                href="/products?new=true"
                className="whitespace-nowrap font-medium"
              >
                New Arrivals
              </Link>
            </li> */}
          </ul>
        </div>
      </nav>

        {/* Admin/Vendor Quick Access */}
        {user && (user.role === "admin" || user.role === "vendor") && (
          <div className="bg-neutral-100 border-t border-neutral-200">
            <div className="container mx-auto py-2 text-center">
              {user.role === "admin" && (
                <Link
                  href="/admin/dashboard"
                  className="text-sm font-medium mx-2 px-4 py-1 border border-primary rounded transition-colors h-8 inline-flex items-center"
                  style={{ color: "hsl(var(--primary))" }}
                >
                  Access Admin Dashboard
                </Link>
              )}
              {user.role === "vendor" && (
                <Link
                  href="/vendor/dashboard"
                  className="text-sm font-medium mx-2 px-4 py-1 border border-primary rounded transition-colors h-8 inline-flex items-center"
                  style={{ color: "hsl(var(--primary))" }}
                >
                  Access Vendor Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export default Navbar;
// Fetch subcategories for hovered category dynamically
//   const { data: hoveredCategoryData } = useQuery<any>({
//     queryKey: [`/api/categories/${hoveredCategory}/subcategories`],
//     queryFn: getQueryFn({ on401: "returnNull" }),
//     enabled: !!hoveredCategory,
//     staleTime: 5 * 60 * 1000,
//   });

//   // Debug logging for categories
//   React.useEffect(() => {
//     console.log("Categories loaded:", categories);
//     if (categories) {
//       categories.forEach((cat) => {
//         console.log(
//           `Category ${cat.name}:`,
//           cat.subcategories?.length || 0,
//           "subcategories",
//         );
//       });
//     }
//   }, [categories]);

//   React.useEffect(() => {
//     if (hoveredCategory && hoveredCategoryData) {
//       console.log(
//         `Hovered category ${hoveredCategory} data:`,
//         hoveredCategoryData,
//       );
//     }
//   }, [hoveredCategory, hoveredCategoryData]);

//   // Fetch cart
//   const { data: cart } = useQuery<Cart>({
//     queryKey: ["/api/cart"],
//     queryFn: getQueryFn({ on401: "returnNull" }),
//   });

//   const cartItemsCount =
//     cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;
//   const cartTotal =
//     cart?.items.reduce(
//       (total, item) => total + item.product.price * item.quantity,
//       0,
//     ) || 0;

//   const performSearch = (query: string) => {
//     if (query.trim()) {
//       setLocation(`/products?search=${encodeURIComponent(query.trim())}`);
//     } else {
//       setLocation("/products");
//     }
//   };

//   const handleSearch = (e: React.FormEvent) => {
//     e.preventDefault();
//     performSearch(searchQuery);
//   };

//   const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setSearchQuery(e.target.value);
//   };

//   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") {
//       e.preventDefault();
//       performSearch(searchQuery);
//     }
//   };

//   const handleClearSearch = () => {
//     setSearchQuery("");
//     setLocation("/products");
//   };

//   const handleLogout = () => {
//     logoutMutation.mutate();
//   };

//   const toggleMobileMenu = () => {
//     setMobileMenuOpen(!mobileMenuOpen);
//   };

//   return (
//     <header className="bg-white shadow-sm sticky top-0 z-50">
//       {/* Top bar with auth and wishlist */}
//       <div className="bg-primary py-2 px-4">
//         <div className="container mx-auto flex justify-between items-center">
//           <p className="text-xs md:text-sm text-white truncate">
//             Free shipping on orders over $50
//           </p>
//           <div className="flex space-x-2 md:space-x-4 text-xs md:text-sm text-white">
//             {!user ? (
//               <>
//                 <Link href="/auth" className="underline whitespace-nowrap">
//                   Login
//                 </Link>
//                 <Link href="/auth" className="underline whitespace-nowrap">
//                   Register
//                 </Link>
//               </>
//             ) : (
//               <DropdownMenu>
//                 <DropdownMenuTrigger className="underline flex items-center text-white">
//                   <span className="hidden sm:inline">Hi, </span>
//                   <span className="truncate max-w-20 sm:max-w-none">
//                     {user.firstName || user.username}
//                   </span>
//                 DropdownMenuTrigger>
//                 <DropdownMenuContent align="end">
//                   <DropdownMenuItem asChild>
//                     <Link href="/account">My Account</Link>
//                   DropdownMenuItem>
//                   <DropdownMenuItem asChild>
//                     <Link href="/orders">My Orders</Link>
//                   DropdownMenuItem>
//                   {user.role === "admin" && (
//                     <DropdownMenuItem asChild>
//                       <Link href="/admin/dashboard">Admin Dashboard</Link>
//                     </DropdownMenuItem>
//                   )}
//                   {user.role === "vendor" && (
//                     <DropdownMenuItem asChild>
//                       <Link href="/vendor/dashboard">Vendor Dashboard</Link>
//                     </DropdownMenuItem>
//                   )}
//                   <DropdownMenuItem onClick={handleLogout}>
//                     Logout
//                   </DropdownMenuItem>
//                 </DropdownMenuContent>
//               </DropdownMenu>
//             )}
//             <Link
//               href="/wishlist"
//               className="underline flex items-center whitespace-nowrap"
//             >
//               <Heart className="w-3 h-3 md:w-4 md:h-4 mr-1" />
//               <span className="hidden sm:inline">Wishlist</span>
//             </Link>
//           </div>
//         </div>
//       </div>

//       {/* Main header with logo, search and cart */}
//       <div className="container mx-auto py-2 md:py-4 px-4">
//         {/* Mobile layout */}
//         <div className="flex md:hidden items-center justify-between mb-3">
//           <Link href="/" className="text-xl font-bold text-[#d50532]">
//             StyleHub<span className="text-[#d50532]">.</span>
//           </Link>
//           <div className="flex items-center space-x-3">
//             <Link href="/cart" className="relative flex items-center">
//               <span className="relative">
//                 <ShoppingBag className="h-5 w-5" />
//                 {cartItemsCount > 0 && (
//                   <Badge
//                     variant="default"
//                     className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 bg-primary text-primary-foreground text-xs"
//                   >
//                     {cartItemsCount}
//                   </Badge>
//                 )}
//               </span>
//             </Link>
//             <button className="p-1" onClick={toggleMobileMenu}>
//               {mobileMenuOpen ? (
//                 <X className="h-5 w-5" />
//               ) : (
//                 <Menu className="h-5 w-5" />
//               )}
//             </button>
//           </div>
//         </div>

//         {/* Desktop layout */}
//         <div className="hidden md:flex items-center justify-between">
//           <div className="flex items-center">
//             <Link href="/" className="text-2xl font-bold text-[#d50532]">
//               StyleHub<span className="text-[#d50532]">.</span>
//             </Link>
//           </div>

//           <form onSubmit={handleSearch} className="relative w-1/2">
//             <Input
//               type="text"
//               placeholder="Search for products..."
//               className="w-full py-2 px-4 pr-20 rounded-full border border-neutral-200 h-10"
//               value={searchQuery}
//               onChange={handleSearchInputChange}
//               onKeyDown={handleKeyDown}
//             />
//             {searchQuery && (
//               <Button
//                 type="button"
//                 variant="outline"
//                 size="icon"
//                 onClick={handleClearSearch}
//                 className="absolute right-12 top-1/2 transform -translate-y-1/2 h-6 w-6 text-neutral-500 hover:text-neutral-700"
//               >
//                 <X className="h-3 w-3" />
//               </Button>
//             )}
//             <Button
//               type="submit"
//               variant="outline"
//               size="icon"
//               className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 text-neutral-500 hover:text-neutral-700"
//             >
//               <Search className="h-3 w-3" />
//             </Button>
//           </form>

//           <div className="flex items-center space-x-6">
//             <Link href="/cart" className="relative flex items-center">
//               <span className="relative">
//                 <ShoppingBag className="h-6 w-6" />
//                 {cartItemsCount > 0 && (
//                   <Badge
//                     variant="default"
//                     className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 bg-primary text-primary-foreground"
//                   >
//                     {cartItemsCount}
//                   </Badge>
//                 )}
//               </span>
//               {cartTotal > 0 && (
//                 <span className="ml-2">${cartTotal.toFixed(2)}</span>
//               )}
//             </Link>
//             <Link
//               href={user ? "/account" : "/auth"}
//               className="flex items-center"
//             >
//               <User className="h-5 w-5 mr-2" />
//               <span>{user ? "Account" : "Sign In"}</span>
//             </Link>
//           </div>
//         </div>

//         {/* Mobile search bar */}
//         <form onSubmit={handleSearch} className="relative w-full md:hidden">
//           <Input
//             type="text"
//             placeholder="Search for products..."
//             className="w-full py-2 px-4 pr-16 rounded-full border border-neutral-200 h-9"
//             value={searchQuery}
//             onChange={handleSearchInputChange}
//             onKeyDown={handleKeyDown}
//           />
//           {searchQuery && (
//             <Button
//               type="button"
//               variant="outline"
//               size="icon"
//               onClick={handleClearSearch}
//               className="absolute right-10 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-500 hover:text-neutral-700"
//             >
//               <X className="h-3 w-3" />
//             </Button>
//           )}
//           <Button
//             type="submit"
//             variant="outline"
//             size="icon"
//             className="absolute right-2 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-500 hover:text-neutral-700"
//           >
//             <Search className="h-3 w-3" />
//           </Button>
//         </form>
//       </div>

//       {/* Navigation with categories - Mobile Menu */}
//       {mobileMenuOpen && (
//         <nav className="md:hidden bg-white border-t border-neutral-200 shadow-lg">
//           <div className="container mx-auto py-2">
//             {/* User account section for mobile */}
//             <div className="px-4 py-3 border-b border-neutral-200">
//               {user ? (
//                 <div className="flex flex-col space-y-2">
//                   <Link
//                     href="/account"
//                     className="flex items-center py-2 text-sm font-medium h-10"
//                     onClick={() => setMobileMenuOpen(false)}
//                   >
//                     <User className="h-4 w-4 mr-2" />
//                     My Account
//                   </Link>
//                   <Link
//                     href="/wishlist"
//                     className="flex items-center py-2 text-sm h-10"
//                     onClick={() => setMobileMenuOpen(false)}
//                   >
//                     <Heart className="h-4 w-4 mr-2" />
//                     Wishlist
//                   </Link>
//                 </div>
//               ) : (
//                 <Link
//                   href="/auth"
//                   className="flex items-center py-2 text-sm font-medium h-10"
//                   onClick={() => setMobileMenuOpen(false)}
//                 >
//                   <User className="h-4 w-4 mr-2" />
//                   Sign In
//                 </Link>
//               )}
//             </div>

//             {/* Categories */}
//             <div className="max-h-96 overflow-y-auto">
//               {categories?.map((category) => (
//                 <div
//                   key={category.id}
//                   className="border-b border-neutral-100 last:border-b-0"
//                 >
//                   <Link
//                     href={`/category/${category.slug}`}
//                     className="flex items-center justify-between px-4 py-3 text-sm font-medium hover:bg-neutral-50 min-h-[48px]"
//                     onClick={() => setMobileMenuOpen(false)}
//                   >
//                     {category.name}
//                     {category.subcategories &&
//                       category.subcategories.length > 0 && (
//                         <ChevronDown className="h-4 w-4" />
//                       )}
//                   </Link>
//                 </div>
//               ))}
//               <div className="border-b border-neutral-100">
//                 <Link
//                   href="/products?new=true"
//                   className="flex items-center px-4 py-3 text-sm font-medium hover:bg-neutral-50 min-h-[48px]"
//                   onClick={() => setMobileMenuOpen(false)}
//                 >
//                   New Arrivals
//                 </Link>
//               </div>
//             </div>

//             {/* Theme toggle */}
//             <div className="px-4 py-3 border-t border-neutral-200 flex justify-between items-center min-h-[56px]">
//               <span className="text-sm font-medium">Theme</span>
//               <ModeToggle />
//             </div>
//           </div>
//         </nav>
//       )}

//       {/* Desktop Navigation */}
//       <nav className="hidden md:block bg-white border-t border-neutral-200">
//         <div className="container mx-auto">
//           <ul className="flex overflow-x-auto">
//             {categories?.map((category) => (
//               <li
//                 key={category.id}
//                 className="category-item relative py-4 px-4 hover:bg-neutral-100"
//                 onMouseEnter={() => {
//                   console.log(
//                     "Mouse entered category:",
//                     category.id,
//                     category.name,
//                   );
//                   setHoveredCategory(category.id);
//                 }}
//                 onMouseLeave={() => {
//                   console.log("Mouse left category:", category.id);
//                   setHoveredCategory(null);
//                 }}
//               >
//                 <div className="flex items-center justify-between">
//                   <Link
//                     href={`/category/${category.slug}`}
//                     className="flex items-center whitespace-nowrap font-medium hover:text-primary transition-colors cursor-pointer"
//                     onClick={() => setHoveredCategory(null)}
//                   >
//                     {category.name}
//                   </Link>
//                   {category.subcategories &&
//                     category.subcategories.length > 0 && (
//                       <ChevronDown className="ml-1 h-4 w-4 text-gray-400" />
//                     )}
//                 </div>

//                 {category.subcategories &&
//                   category.subcategories.length > 0 &&
//                   hoveredCategory === category.id && (
//                     <div
//                       className="fixed top-[170px] left-0 right-0 bg-white shadow-2xl border border-gray-200 z-[9999]"
//                       style={{ width: "100vw" }}
//                       onMouseEnter={() =>
//                         console.log(
//                           `Rendering mega menu for category ${category.id} (${category.name}) with ${category.subcategories?.length} subcategories`,
//                         )
//                       }
//                       onMouseLeave={() => setHoveredCategory(null)}
//                     >
//                       <div className="max-w-7xl mx-auto px-8 py-10">
//                         <div className="grid grid-cols-6 gap-x-8 gap-y-6">
//                           {category.subcategories.map(
//                             (subcat: any, index: number) => (
//                               <div key={subcat.id} className="space-y-4">
//                                 {/* Subcategory Header */}
//                                 <div className="border-b border-pink-200 pb-3">
//                                   <Link
//                                     href={`/category/${subcat.slug}`}
//                                     className="font-bold text-pink-600 text-sm uppercase tracking-wider hover:text-pink-700 transition-colors block"
//                                     onClick={() => setHoveredCategory(null)}
//                                   >
//                                     {subcat.name}
//                                   </Link>
//                                 </div>

//                                 {/* Detail Categories */}
//                                 <div className="space-y-3">
//                                   {subcat.subcategories &&
//                                   subcat.subcategories.length > 0 ? (
//                                     subcat.subcategories.map(
//                                       (detailCat: any) => (
//                                         <Link
//                                           key={detailCat.id}
//                                           href={`/category/${detailCat.slug}`}
//                                           className="block text-sm text-gray-800 hover:text-[#d50532] transition-colors py-1 font-medium"
//                                           onClick={() =>
//                                             setHoveredCategory(null)
//                                           }
//                                         >
//                                           {detailCat.name}
//                                         </Link>
//                                       ),
//                                     )
//                                   ) : (
//                                     <>
//                                       <Link
//                                         href={`/category/${subcat.slug}`}
//                                         className="block text-sm text-gray-800 hover:text-[#d50532] transition-colors py-1 font-medium"
//                                         onClick={() => setHoveredCategory(null)}
//                                       >
//                                         All {subcat.name}
//                                       </Link>
//                                     </>
//                                   )}
//                                 </div>
//                               </div>
//                             ),
//                           )}

//                           {/* Fill remaining columns with featured content */}
//                           {/* {Array.from({
//                             length: Math.max(
//                               0,
//                               6 - category.subcategories.length,
//                             ),
//                           }).map((_, index) => (
//                             <div
//                               key={`featured-${index}`}
//                               className="space-y-4"
//                             >
//                               <div className="border-b border-pink-200 pb-3">
//                                 <span className="font-bold text-pink-600 text-sm uppercase tracking-wider block">
//                                   Featured
//                                 </span>
//                               </div>
//                               <div className="space-y-3">
//                                 <Link
//                                   href={`/products?categoryId=${category.id}&featured=true`}
//                                   className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
//                                   onClick={() => setHoveredCategory(null)}
//                                 >
//                                   Best Sellers
//                                 </Link>
//                                 <Link
//                                   href={`/products?categoryId=${category.id}&new=true`}
//                                   className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
//                                   onClick={() => setHoveredCategory(null)}
//                                 >
//                                   New Arrivals
//                                 </Link>
//                                 <Link
//                                   href={`/products?categoryId=${category.id}&sale=true`}
//                                   className="block text-sm text-gray-800 hover:text-pink-600 transition-colors py-1 font-medium"
//                                   onClick={() => setHoveredCategory(null)}
//                                 >
//                                   Sale
//                                 </Link>
//                               </div>
//                             </div>
//                           ))} */}
//                         </div>
//                       </div>
//                     </div>
//                   )}
//               </li>
//             ))}
//             {/* <li className="py-4 px-4 hover:bg-neutral-100 cursor-pointer">
//               <Link
//                 href="/products?new=true"
//                 className="whitespace-nowrap font-medium"
//               >
//                 New Arrivals
//               </Link>
//             </li> */}
//           </ul>
//         </div>
//       </nav>

//       {/* Admin/Vendor Quick Access */}
//       {user && (user.role === "admin" || user.role === "vendor") && (
//         <div className="hidden md:block bg-neutral-100 border-t border-neutral-200">
//           <div className="container mx-auto py-2 text-center">
//             {user.role === "admin" && (
//               <Link
//                 href="/admin/dashboard"
//                 className="text-sm font-medium mx-2 px-4 py-1 border border-primary rounded transition-colors h-8 inline-flex items-center"
//                 style={{ color: "hsl(var(--primary))" }}
//               >
//                 Access Admin Dashboard
//               </Link>
//             )}
//             {user.role === "vendor" && (
//               <Link
//                 href="/vendor/dashboard"
//                 className="text-sm font-medium mx-2 px-4 py-1 border border-primary rounded transition-colors h-8 inline-flex items-center"
//                 style={{ color: "hsl(var(--primary))" }}
//               >
//                 Access Vendor Dashboard
//               </Link>
//             )}
//           </div>
//         </div>
//       )}
//     </header>
//   );
// };

// export default Navbar;
