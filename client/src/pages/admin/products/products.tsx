import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Product, Category } from "@shared/schema";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// The rest of your imports...

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Loader2,
  Eye,
  Filter,
  X,
  Upload,
  Download,
  SortAsc,
} from "lucide-react";

const AdminProductsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sortBy, setSortBy] = useState("");

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [productToView, setProductToView] = useState<Product | null>(null);

  // Filter states
  const [priceSort, setPriceSort] = useState<string>("");
  const [stockFilter, setStockFilter] = useState<string>("");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  // Import states
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [selectedImportCategory, setSelectedImportCategory] =
    useState<string>("");
  const [selectedImportSubcategory, setSelectedImportSubcategory] =
    useState<string>("");
  const [selectedImportDetailCategory, setSelectedImportDetailCategory] =
    useState<string>("");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/products", { sortBy, sortOrder }],
    queryFn: getQueryFn({ on401: "throw" }),
  });

// Fetch categories to display category names
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Get primary categories (level 0)
  const primaryCategories = categories?.filter((cat) => cat.level === 0) || [];

  // Fetch subcategories using the correct API endpoint
  const { data: subcategoriesData } = useQuery<Category[]>({
    queryKey: [
      "/api/categories/subcategories",
      { categoryId: selectedImportCategory },
    ],
    queryFn: async () => {
      if (!selectedImportCategory) return [];

      try {
        const response = await fetch(
          `/api/categories/subcategories?categoryId=${selectedImportCategory}`,
        );
        if (!response.ok) return [];
        return await response.json();
      } catch (error) {
        console.error("Error fetching subcategories:", error);
        return [];
      }
    },
    enabled: !!selectedImportCategory,
  });

  // Use the fetched subcategories data
  const subcategories = subcategoriesData || [];

  // Fetch detail categories using the correct API endpoint
  const { data: detailCategoriesData } = useQuery<Category[]>({
    queryKey: ["/api/admin/deatilscategories", selectedImportSubcategory],
    queryFn: async () => {
      if (!selectedImportSubcategory) return [];

      try {
        const response = await fetch(`/api/admin/deatilscategories`);
        if (!response.ok) return [];
        const allCategories = await response.json();

        // Filter to get only detail categories (level 3) for the selected subcategory
        return allCategories.filter(
          (cat: Category) =>
            cat.level === 3 &&
            cat.parentId?.toString() === selectedImportSubcategory,
        );
      } catch (error) {
        console.error("Error fetching detail categories:", error);
        return [];
      }
    },
    enabled: !!selectedImportSubcategory,
  });

  // Use the fetched detail categories data
  const detailCategories = detailCategoriesData || [];

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiRequest(
        "DELETE",
        `/api/admin/products/${productId}`,
      );
      if (!res.ok) {
        throw new Error("Failed to delete product");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product deleted",
        description: "The product has been deleted successfully.",
      });
      setShowDeleteDialog(false);
      setSelectedProduct(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  // Import products mutation
  const importProductsMutation = useMutation({
    mutationFn: async (products: any[]) => {
      const res = await apiRequest("POST", "/api/admin/products/import", {
        products,
      });
      if (!res.ok) {
        throw new Error("Failed to import products");
      }
      return await res.json();
    },
    onSuccess: (data) => {
      // Invalidate and refetch the products query to show updated list
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.refetchQueries({ queryKey: ["/api/admin/products"] });

      let successMessage = `Successfully imported ${data.imported} products`;
      if (data.total && data.imported < data.total) {
        successMessage += ` out of ${data.total} total`;
      }

      toast({
        title: "Products imported",
        description: successMessage,
      });

      // Show errors if any
      if (data.errors && data.errors.length > 0) {
        console.log("Import errors:", data.errors);
        toast({
          title: "Import completed with some errors",
          description: `${data.errors.length} items had issues. Check console for details.`,
          variant: "destructive",
        });
      }

      setShowImportDialog(false);
      setImportFile(null);
      setImportPreview([]);
    },
    onError: (error: Error) => {
      toast({
        title: "Import failed",
        description: error.message || "Failed to import products",
        variant: "destructive",
      });
    },
  });

  // Handle delete
  const handleDelete = () => {
    if (selectedProduct) {
      deleteProductMutation.mutate(selectedProduct.id);
    }
  };

  // Handle delete click
  const handleDeleteClick = (product: Product) => {
    setSelectedProduct(product);
    setShowDeleteDialog(true);
  };

  // Handle view details click
  const handleViewClick = (product: Product) => {
    setProductToView(product);
    setShowDetailsDialog(true);
  };

  //clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setPriceSort("");
    setStockFilter("");
    setTagFilter("");
  };

  // Handle file upload for CSV import
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    setImportFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      handleCSVImport(text);
    };

    reader.readAsText(file);
  };

  // Handle CSV import logic
  const handleCSVImport = (csvText: string) => {
    try {
      const lines = csvText.trim().split("\n");
      if (lines.length < 2) {
        toast({
          title: "Invalid CSV",
          description: "CSV file must have at least a header and one data row",
          variant: "destructive",
        });
        return;
      }

      const headers = lines[0]
        .split(",")
        .map((h) => h.trim().replace(/"/g, ""));
      const requiredHeaders = ["name", "price"];
      const missingHeaders = requiredHeaders.filter(
        (h) => !headers.includes(h),
      );

      if (missingHeaders.length > 0) {
        toast({
          title: "Missing Required Headers",
          description: `CSV must include: ${missingHeaders.join(", ")}`,
          variant: "destructive",
        });
        return;
      }

      const productGroups = new Map();

      lines.slice(1).forEach((line, index) => {
        if (!line.trim()) return;

        const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
        const row: any = { id: index + 1 };
        headers.forEach((header, idx) => {
          row[header] = values[idx] || "";
        });

        const productName = row.name || row.Name;
        if (!productName) return;

        // Check if this product already exists in our groups
        if (!productGroups.has(productName)) {
          // Use selected categories or fall back to CSV data
          let categoryId = selectedImportDetailCategory
            ? parseInt(selectedImportDetailCategory)
            : selectedImportSubcategory
              ? parseInt(selectedImportSubcategory)
              : selectedImportCategory
                ? parseInt(selectedImportCategory)
                : null;

          // If no category selected, try to get from CSV
          if (!categoryId && (row.categoryId || row.CategoryId)) {
            const providedCategoryId = parseInt(
              row.categoryId || row.CategoryId,
            );
            const categoryExists = categories?.some(
              (cat) => cat.id === providedCategoryId,
            );
            if (categoryExists) {
              categoryId = providedCategoryId;
            }
          }

          const product = {
            name: productName,
            description: row.description || row.Description || "",
            price: parseFloat(row.price || row.Price) || 0,
            comparePrice:
              row.comparePrice || row.ComparePrice
                ? parseFloat(row.comparePrice || row.ComparePrice)
                : undefined,
            categoryId: categoryId,
            stock: parseInt(row.stock || row.Stock || "0"),
            sku: row.sku || row.SKU || "",
            featured:
              (row.featured || row.Featured || "false").toLowerCase() ===
              "true",
            isNew: (row.isNew || row.IsNew || "false").toLowerCase() === "true",
            images:
              row.images || row.Images
                ? (row.images || row.Images).split("|").filter(Boolean)
                : [],
            variants: [],
          };

          productGroups.set(productName, { product, variants: [] });
        }

        // Check if this row has variant data
        const hasVariantData =
          row.variantColor ||
          row.VariantColor ||
          row.variantSize ||
          row.VariantSize ||
          row.variantPrice ||
          row.VariantPrice ||
          row.variantStock ||
          row.VariantStock ||
          row.variantSku ||
          row.VariantSku;

        if (hasVariantData) {
          const variant = {
            color: row.variantColor || row.VariantColor || "",
            size: row.variantSize || row.VariantSize || "",
            price:
              row.variantPrice || row.VariantPrice
                ? parseFloat(row.variantPrice || row.VariantPrice)
                : undefined,
            stock: parseInt(row.variantStock || row.VariantStock || "0"),
            sku: row.variantSku || row.VariantSku || "",
            images:
              row.variantImages || row.VariantImages
                ? (row.variantImages || row.VariantImages)
                  .split("|")
                  .filter(Boolean)
                : [],
          };

          productGroups.get(productName).variants.push(variant);
        }
      });

      const products = Array.from(productGroups.values())
        .map(({ product, variants }) => {
          // If variants exist, add them to the product
          if (variants.length > 0) {
            return {
              ...product,
              variants: variants,
            };
          }
          return product;
        })
        .filter((product) => product.name.trim());

      if (products.length === 0) {
        toast({
          title: "No Valid Products",
          description: "No valid products found in the file",
          variant: "destructive",
        });
        return;
      }

      setImportPreview(products);
    } catch (error) {
      console.error("Error parsing CSV:", error);
      toast({
        title: "CSV Parse Error",
        description: "Failed to parse CSV file. Please check the format.",
        variant: "destructive",
      });
    }
  };

  // Handle import execution
  const handleImport = () => {
    if (importPreview.length === 0) {
      toast({
        title: "No Data",
        description: "Please upload a valid CSV file with products",
        variant: "destructive",
      });
      return;
    }

    // Use the parsed preview products directly since they already have the correct category assignment
    const products = importPreview.filter((product) => product.name.trim());

    if (products.length === 0) {
      toast({
        title: "No Valid Products",
        description: "No valid products found in the file",
        variant: "destructive",
      });
      return;
    }

    console.log("Importing products:", products);
    importProductsMutation.mutate(products);
  };

  // Download CSV template
  const downloadTemplate = () => {
    // Use selected category or get first available category ID
    const categoryId =
      selectedImportDetailCategory ||
      selectedImportSubcategory ||
      selectedImportCategory ||
      (categories && categories.length > 0 ? categories[0].id : "CATEGORY_ID");

    const csvHeaders = [
      "name",
      "description",
      "price",
      "comparePrice",
      "categoryId",
      "stock",
      "sku",
      "featured",
      "isNew",
      "images",
      "variantColor",
      "variantSize",
      "variantPrice",
      "variantStock",
      "variantSku",
      "variantImages",
    ];

    const csvContent = [
      csvHeaders.join(","),
      `Sample T-Shirt,Comfortable cotton t-shirt,29.99,39.99,${categoryId},25,TSHIRT-001,true,true,https://example.com/tshirt1.jpg,Red,S,29.99,25,TSHIRT-001-RED-S,https://example.com/tshirt-red.jpg`,
      `Sample T-Shirt,Comfortable cotton t-shirt,29.99,39.99,${categoryId},30,TSHIRT-001,true,true,https://example.com/tshirt1.jpg,Red,M,29.99,30,TSHIRT-001-RED-M,https://example.com/tshirt-red.jpg`,
      `Sample T-Shirt,Comfortable cotton t-shirt,29.99,39.99,${categoryId},20,TSHIRT-001,true,true,https://example.com/tshirt1.jpg,Blue,S,29.99,20,TSHIRT-001-BLUE-S,https://example.com/tshirt-blue.jpg`,
      `Sample T-Shirt,Comfortable cotton t-shirt,29.99,39.99,${categoryId},15,TSHIRT-001,true,true,https://example.com/tshirt1.jpg,Blue,M,29.99,15,TSHIRT-001-BLUE-M,https://example.com/tshirt-blue.jpg`,
      `Simple Product,Product without variants,19.99,24.99,${categoryId},50,SIMPLE-001,false,false,https://example.com/simple.jpg,,,,,,`,
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "products-import-template.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter products based on search query and category filter
  const filteredProducts = React.useMemo(() => {
    if (!products) return [];

    let filtered = products.filter((product) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.id.toString().includes(searchQuery);

      const matchesCategory =
        !categoryFilter ||
        categoryFilter === "all" ||
        product.categoryId?.toString() === categoryFilter;

      // Stock filter
      const matchesStock =
        stockFilter === "" ||
        stockFilter === "all" ||
        (stockFilter === "in-stock" && product.stock > 0) ||
        (stockFilter === "low-stock" && product.stock > 0 && product.stock <= 10) ||
        (stockFilter === "out-of-stock" && product.stock === 0);

      // Tag filter (featured, new, etc.)
      const matchesTag =
        tagFilter === "" ||
        tagFilter === "all" ||
        (tagFilter === "featured" && product.featured);

      return matchesSearch && matchesCategory && matchesStock && matchesTag;
    });

    // Apply sorting from column click
    if (sortBy) {
      filtered.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        // Handle string comparison
        if (typeof valA === "string" && typeof valB === "string") {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return sortOrder === "asc" ? -1 : 1;
        if (valA > valB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    }

    // Existing price filter logic (optional, if you want both)
    if (priceSort === "low-to-high") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (priceSort === "high-to-low") {
      filtered.sort((a, b) => b.price - a.price);
    }

    return filtered;
  }, [
    products,
    searchQuery,
    categoryFilter,
    stockFilter,
    tagFilter,
    priceSort,
    sortBy,
    sortOrder,
  ]);

  // Paginate products
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const totalPages = Math.ceil(filteredProducts.length / pageSize);

 const handleSort = (column: string) => {
  if (sortBy === column) {
    // Same column → toggle asc <-> desc
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  } else {
    // Naya column → hamesha ascending se start
    setSortBy(column);
    setSortOrder("asc");
  }
};


  const renderSortIcon = (column: string) => {
    return (
      <ArrowUpDown
        className={`ml-1 h-4 w-4 ${sortBy === column ? "opacity-100" : "opacity-40"
          }`}
      />
    );
  };

  const [, setLocation] = useLocation();

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowImportDialog(true)}
            className="w-full sm:w-auto"
          >
            <Download className="mr-2 h-4 w-4" />
            Import CSV
          </Button>
          <Link href="/admin/products/add">
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                className="pl-8 h-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-64">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories
                    ?.filter((c) => !c.parentId)
                    .map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 h-10"
            >
              <Filter className="h-4 w-4" />
              Filters
            </Button>

            {(searchQuery ||
              categoryFilter ||
              priceSort ||
              stockFilter ||
              tagFilter) && (
                <Button
                  variant="outline"
                  onClick={clearAllFilters}
                  className="h-10"
                >
                  Clear Filters
                </Button>
              )}
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Price Sort */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Sort by Price
                </label>
                <Select value={priceSort} onValueChange={setPriceSort}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Relevance" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Relevance</SelectItem>
                    <SelectItem value="low-to-high">
                      Price: Low to High
                    </SelectItem>
                    <SelectItem value="high-to-low">
                      Price: High to Low
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stock Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Filter by Stock
                </label>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="All Stock" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in-stock">In Stock</SelectItem>
                    <SelectItem value="low-stock">
                      Low Stock (&le; 10)
                    </SelectItem>
                    <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tag Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Filter by Tag
                </label>
                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="All Tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    <SelectItem value="featured">Featured</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Product</CardTitle>
          <CardDescription>
            Manage your products, stock levels, and prices
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">
                        <button
                          className="flex items-center"
                          onClick={() => handleSort("id")}
                        >
                          ID {renderSortIcon("id")}
                        </button>
                      </TableHead>
                      <TableHead>
                        <button
                          className="flex items-center"
                          onClick={() => handleSort("name")}
                        >
                          Name {renderSortIcon("name")}
                        </button>
                      </TableHead>
                      <TableHead>
                        <button
                          className="flex items-center"
                          onClick={() => handleSort("price")}
                        >
                          Price {renderSortIcon("price")}

                        </button>
                      </TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className="hover:bg-muted/50 cursor-pointer"
                        onClick={() =>
                          setLocation(`/admin/products/details/${product.id}`)
                        }
                      >
                        <TableCell className="font-medium">
                          {product.id}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            {product.images && product.images[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-10 w-10 rounded object-cover mr-3"
                              />
                            ) : Array.isArray(product.variants) &&
                              product.variants[0]?.images[0] ? (
                              <img
                                src={product.variants[0].images[0]}
                                alt={product.name}
                                className="h-10 w-10 rounded object-cover mr-3"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded bg-muted flex items-center justify-center mr-3">
                                <span className="text-xs text-muted-foreground">
                                  No img
                                </span>
                              </div>
                            )}
                            <div>{/* ...rest of your product info... */}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            {formatPrice(product.price)}
                            {product.comparePrice &&
                              product.comparePrice > product.price && (
                                <div className="text-sm text-muted-foreground line-through">
                                  {formatPrice(product.comparePrice)}
                                </div>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {product.categoryId
                            ? categories?.find(
                              (c) => c.id === product.categoryId,
                            )?.name || `Category ${product.categoryId}`
                            : "Uncategorized"}
                        </TableCell>
                        <TableCell>
                          {product.stock && product.stock > 0 ? (
                            <Badge
                              variant="outline"
                              className="bg-green-100 text-green-800"
                            >
                              In Stock ({product.stock})
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-red-100 text-red-800"
                            >
                              Out of Stock
                            </Badge>
                          )}
                          {product.featured && (
                            <Badge
                              variant="outline"
                              className="ml-2 bg-blue-100 text-blue-800"
                            >
                              Featured
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div
                            className="flex justify-end gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewClick(product);
                              }}
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>

                            <Link href={`/admin/products/edit/${product.id}`}>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>

                            {/* add delete buton start */}
                            <AlertDialog
                              open={
                                showDeleteDialog &&
                                selectedProduct?.id === product.id
                              }
                              onOpenChange={setShowDeleteDialog}
                            >
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClick(product);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Are you sure?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will
                                    permanently delete the product and remove it
                                    from our servers.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={handleDelete}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {deleteProductMutation.isPending ? (
                                      <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Deleting...
                                      </>
                                    ) : (
                                      "Delete"
                                    )}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>

                            {/* add delete buton end */}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Enhanced Pagination */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t">
                {/* Rows per page */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Rows per page:
                  </span>
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(value) => {
                      setPageSize(parseInt(value));
                      setPage(1); // Reset to first page when changing page size
                    }}
                  >
                    <SelectTrigger className="w-[70px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Results info and pagination */}
                <div className="flex items-center gap-4">
                  {/* Results count */}
                  <span className="text-sm text-muted-foreground">
                    {filteredProducts.length > 0
                      ? `${(page - 1) * pageSize + 1}-${Math.min(
                        page * pageSize,
                        filteredProducts.length,
                      )} of ${filteredProducts.length}`
                      : "0 of 0"}
                  </span>

                  {/* Page navigation */}
                  {totalPages > 1 && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>

                      {/* Page numbers */}
                      <div className="flex items-center gap-1">
                        {/* First page */}
                        {page > 3 && (
                          <>
                            <Button
                              variant={page === 1 ? "default" : "outline"}
                              size="sm"
                              onClick={() => setPage(1)}
                              className="h-8 w-8 p-0"
                            >
                              1
                            </Button>
                            {page > 4 && <span className="text-sm">...</span>}
                          </>
                        )}

                        {/* Current page and surrounding pages */}
                        {Array.from(
                          { length: Math.min(5, totalPages) },
                          (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (page <= 3) {
                              pageNum = i + 1;
                            } else if (page > totalPages - 3) {
                              pageNum = totalPages - 4 + i;
                            } else {
                              pageNum = page - 2 + i;
                            }

                            if (pageNum < 1 || pageNum > totalPages)
                              return null;
                            if (pageNum === 1 && page > 3) return null;
                            if (pageNum === totalPages && page < totalPages - 2)
                              return null;

                            return (
                              <Button
                                key={pageNum}
                                variant={
                                  page === pageNum ? "default" : "outline"
                                }
                                size="sm"
                                onClick={() => setPage(pageNum)}
                                className="h-8 w-8 p-0"
                              >
                                {pageNum}
                              </Button>
                            );
                          },
                        )}

                        {/* Last page */}
                        {page < totalPages - 2 && (
                          <>
                            {page < totalPages - 3 && (
                              <span className="text-sm">...</span>
                            )}
                            <Button
                              variant={
                                page === totalPages ? "default" : "outline"
                              }
                              size="sm"
                              onClick={() => setPage(totalPages)}
                              className="h-8 w-8 p-0"
                            >
                              {totalPages}
                            </Button>
                          </>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Import Products Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Products from CSV</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Category Selection */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-3">
                Select Category Hierarchy
              </h4>
              <p className="text-sm text-blue-700 mb-4">
                Choose the category hierarchy for your imported products. All
                products will be assigned to the selected category level.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Primary Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-blue-800 mb-2">
                    Primary Category (Level 0)
                  </label>
                  <Select
                    value={selectedImportCategory}
                    onValueChange={(value) => {
                      setSelectedImportCategory(value);
                      setSelectedImportSubcategory("");
                      setSelectedImportDetailCategory("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select primary category" />
                    </SelectTrigger>
                    <SelectContent>
                      {primaryCategories.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id.toString()}
                        >
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Subcategory Selection */}
                <div>
                  <label className="block text-sm font-medium text-blue-800 mb-2">
                    Subcategory (Level 2)
                  </label>
                  <Select
                    value={selectedImportSubcategory}
                    onValueChange={(value) => {
                      setSelectedImportSubcategory(value);
                      setSelectedImportDetailCategory("");
                    }}
                    disabled={!selectedImportCategory}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subcategory" />
                    </SelectTrigger>
                    <SelectContent>
                      {subcategories.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id.toString()}
                        >
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!selectedImportCategory && (
                    <p className="text-xs text-gray-500 mt-1">
                      Select a primary category first
                    </p>
                  )}
                </div>

                {/* Detail Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-blue-800 mb-2">
                    Detail Category (Level 3)
                  </label>
                  <Select
                    value={selectedImportDetailCategory}
                    onValueChange={setSelectedImportDetailCategory}
                    disabled={!selectedImportSubcategory}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select detail category" />
                    </SelectTrigger>
                    <SelectContent>
                      {detailCategories.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id.toString()}
                        >
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!selectedImportSubcategory && (
                    <p className="text-xs text-gray-500 mt-1">
                      Select a subcategory first
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-100 rounded">
                <p className="text-xs text-blue-700">
                  <strong>Selected Category Path:</strong>{" "}
                  {selectedImportCategory &&
                    selectedImportSubcategory &&
                    selectedImportDetailCategory
                    ? `${primaryCategories.find((c) => c.id.toString() === selectedImportCategory)?.name} → ${subcategories.find((c) => c.id.toString() === selectedImportSubcategory)?.name} → ${detailCategories.find((c) => c.id.toString() === selectedImportDetailCategory)?.name}`
                    : selectedImportCategory && selectedImportSubcategory
                      ? `${primaryCategories.find((c) => c.id.toString() === selectedImportCategory)?.name} → ${subcategories.find((c) => c.id.toString() === selectedImportSubcategory)?.name}`
                      : selectedImportCategory
                        ? primaryCategories.find(
                          (c) => c.id.toString() === selectedImportCategory,
                        )?.name
                        : "No category selected"}
                </p>
              </div>

              <div className="mt-3">
                <Button variant="outline" size="sm" onClick={downloadTemplate}>
                  <Download className="mr-2 h-4 w-4" />
                  Download Template
                </Button>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-2">
                CSV Format Instructions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-gray-800 mb-1">
                    Required Fields:
                  </h5>
                  <ul className="text-xs text-gray-600 list-disc list-inside space-y-1">
                    <li>
                      <strong>name</strong> - Product name
                    </li>
                    <li>
                      <strong>price</strong> - Product price
                    </li>
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-gray-800 mb-1">
                    Optional Fields:
                  </h5>
                  <ul className="text-xs text-gray-600 list-disc list-inside space-y-1">
                    <li>description, stock, sku, featured, images</li>
                    <li>variantColor, variantSize, variantPrice, etc.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Upload CSV File
              </label>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="cursor-pointer"
                disabled={!selectedImportCategory}
              />
              <p className="text-sm text-muted-foreground">
                {!selectedImportCategory
                  ? "Please select a category hierarchy first before uploading the CSV file."
                  : "Upload a CSV file with product data. All products will be assigned to your selected category."}
              </p>
              {selectedImportCategory && (
                <div className="mt-2 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-800 mb-1">
                    Category Assignment:
                  </p>
                  <p className="text-xs text-green-600">
                    All imported products will be assigned to:{" "}
                    <strong>
                      {selectedImportDetailCategory
                        ? detailCategories.find(
                          (c) =>
                            c.id.toString() === selectedImportDetailCategory,
                        )?.name
                        : selectedImportSubcategory
                          ? subcategories.find(
                            (c) =>
                              c.id.toString() === selectedImportSubcategory,
                          )?.name
                          : primaryCategories.find(
                            (c) => c.id.toString() === selectedImportCategory,
                          )?.name}
                    </strong>
                  </p>
                </div>
              )}
            </div>

            {/* Preview */}
            {importPreview.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">
                  Preview ({importPreview.length} rows)
                </h4>
                <div className="border rounded-lg max-h-64 overflow-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left">Product Name</th>
                        <th className="px-3 py-2 text-left">Price</th>
                        <th className="px-3 py-2 text-left">Stock</th>
                        <th className="px-3 py-2 text-left">Variant Color</th>
                        <th className="px-3 py-2 text-left">Variant Size</th>
                        <th className="px-3 py-2 text-left">Variant Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importPreview.slice(0, 10).map((row, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-3 py-2">{row.name || row.Name}</td>
                          <td className="px-3 py-2">
                            ${row.price || row.Price}
                          </td>
                          <td className="px-3 py-2">
                            {row.stock || row.Stock}
                          </td>
                          <td className="px-3 py-2">
                            {row.variantColor || row.VariantColor || "-"}
                          </td>
                          <td className="px-3 py-2">
                            {row.variantSize || row.VariantSize || "-"}
                          </td>
                          <td className="px-3 py-2">
                            {row.variantStock || row.VariantStock || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {importPreview.length > 10 && (
                    <div className="px-3 py-2 bg-gray-50 text-xs text-gray-600">
                      ... and {importPreview.length - 10} more rows
                    </div>
                  )}
                </div>

                {/* Show grouped products summary */}
                <div className="mt-2 text-xs text-gray-600">
                  {(() => {
                    const productGroups = new Map();
                    importPreview.forEach((row) => {
                      const productName = row.name || row.Name || "";
                      if (!productName.trim()) return;
                      if (!productGroups.has(productName)) {
                        productGroups.set(productName, 0);
                      }
                      productGroups.set(
                        productName,
                        productGroups.get(productName) + 1,
                      );
                    });
                    const uniqueProducts = productGroups.size;
                    const withVariants = Array.from(
                      productGroups.values(),
                    ).filter((count) => count > 1).length;
                    return `Will create ${uniqueProducts} unique products${withVariants > 0 ? ` (${withVariants} with variants)` : ""}`;
                  })()}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowImportDialog(false);
                setImportFile(null);
                setImportPreview([]);
                setSelectedImportCategory("");
                setSelectedImportSubcategory("");
                setSelectedImportDetailCategory("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={
                importPreview.length === 0 ||
                importProductsMutation.isPending ||
                (!selectedImportCategory &&
                  !selectedImportSubcategory &&
                  !selectedImportDetailCategory)
              }
            >
              {importProductsMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Import {importPreview.length} Products
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Details Modal */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Product Details
            </DialogTitle>
          </DialogHeader>

          {productToView && (
            <div className="space-y-6">
              {/* Product Images */}
              {productToView.images && productToView.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {productToView.images.slice(0, 4).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${productToView.name} ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                  ))}
                </div>
              )}

              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-700">
                      Product Name
                    </h3>
                    <p className="text-lg">{productToView.name}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-700">Price</h3>
                    <p className="text-lg font-bold text-green-600">
                      {formatPrice(productToView.price)}
                    </p>
                    {productToView.comparePrice &&
                      productToView.comparePrice > productToView.price && (
                        <p className="text-sm text-gray-500 line-through">
                          {formatPrice(productToView.comparePrice)}
                        </p>
                      )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-700">Stock</h3>
                    <p
                      className={`text-lg ${productToView.stock && productToView.stock > 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {productToView.stock || 0} units
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-700">SKU</h3>
                    <p>{productToView.sku || "N/A"}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-700">Category</h3>
                    <p>
                      {productToView.categoryId
                        ? categories?.find(
                          (c) => c.id === productToView.categoryId,
                        )?.name || `Category ${productToView.categoryId}`
                        : "Uncategorized"}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-700">Slug</h3>
                    <p className="font-mono text-sm bg-gray-100 p-2 rounded">
                      {productToView.slug}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-700">Status</h3>
                    <div className="flex gap-2">
                      {productToView.featured && (
                        <Badge className="bg-blue-100 text-blue-800">
                          Featured
                        </Badge>
                      )}
                      <Badge
                        className={
                          productToView.stock && productToView.stock > 0
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }
                      >
                        {productToView.stock && productToView.stock > 0
                          ? "In Stock"
                          : "Out of Stock"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {productToView.description && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">
                    Description
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="whitespace-pre-wrap">
                      {productToView.description}
                    </p>
                  </div>
                </div>
              )}

              {/* Meta Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productToView.metaTitle && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Meta Title</h3>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {productToView.metaTitle}
                    </p>
                  </div>
                )}
                {productToView.metaDescription && (
                  <div>
                    <h3 className="font-semibold text-gray-700">
                      Meta Description
                    </h3>
                    <p className="text-sm bg-gray-50 p-2 rounded">
                      {productToView.metaDescription}
                    </p>
                  </div>
                )}
              </div>

              {/* Variants */}
              {productToView.variants &&
                typeof productToView.variants !== "string" &&
                productToView.variants.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Variants ({productToView.variants.length})
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {productToView.variants.map(
                          (variant: any, index: number) => (
                            <div
                              key={index}
                              className="bg-white p-2 rounded border text-sm"
                            >
                              <p>
                                <strong>Color:</strong> {variant.color || "N/A"}
                              </p>
                              <p>
                                <strong>Size:</strong> {variant.size || "N/A"}
                              </p>
                              <p>
                                <strong>Price:</strong>{" "}
                                {formatPrice(variant.price || 0)}
                              </p>
                              <p>
                                <strong>Stock:</strong> {variant.stock || 0}
                              </p>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDetailsDialog(false)}
            >
              Close
            </Button>
            {productToView && (
              <Link href={`/admin/products/edit/${productToView.id}`}>
                <Button>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Product
                </Button>
              </Link>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProductsPage;
