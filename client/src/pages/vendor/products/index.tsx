import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import VendorLayout from "../layout";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Package,
  Search,
  PlusCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Loader2,
  AlertCircle,
  RefreshCw,
  MessageSquare,
  Calendar,
} from "lucide-react";
import { Link } from "wouter";
import { formatPrice, formatDate } from "@/lib/utils";
import { Product } from "@shared/schema";
import { toast } from "@/hooks/use-toast";
import ProductDetailsModal from "@/components/vendor/product-details-modal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const VendorProducts: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [rejectionDialog, setRejectionDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productDetailsModalOpen, setProductDetailsModalOpen] = useState(false);
  const [productDetailsSelected, setProductDetailsSelected] = useState<Product | null>(null);

  // Fetch vendor products
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery<Product[]>({
    queryKey: ["/api/vendor/products"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Re-request approval mutation
  const reRequestApprovalMutation = useMutation({
    mutationFn: async (productId: number) => {
      const response = await fetch(`/api/vendor/products/${productId}/request-approval`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to request approval");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Approval Requested",
        description: "Your product has been submitted for review again",
      });
      refetch();
      setRejectionDialog(false);
      setSelectedProduct(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to request approval",
        variant: "destructive",
      });
    },
  });

  // Filter products based on search query and filters
  const filteredProducts = products
    ? products.filter((product) => {
        // Search filter
        const searchMatch = searchQuery === "" || 
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.sku?.toLowerCase().includes(searchQuery.toLowerCase());

        // Status filter
        const statusMatch = statusFilter === "all" || 
          (statusFilter === "approved" && product.approvalStatus === "approved") ||
          (statusFilter === "pending" && product.approvalStatus === "pending") ||
          (statusFilter === "rejected" && product.approvalStatus === "rejected");

        // Stock filter
        const stockMatch = stockFilter === "all" ||
          (stockFilter === "in-stock" && product.stock > 0) ||
          (stockFilter === "low-stock" && product.stock > 0 && product.stock <= 10) ||
          (stockFilter === "out-of-stock" && product.stock === 0);

        return searchMatch && statusMatch && stockMatch;
      })
    : [];

  // Handle product deletion
  const handleDeleteClick = (productId: number) => {
    setProductToDelete(productId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete) {
      try {
        const response = await fetch(`/api/vendor/products/${productToDelete}`, {
          method: "DELETE",
        });

        if (response.ok) {
          toast({
            title: "Product deleted",
            description: "Product has been successfully deleted.",
          });
          refetch(); // Refresh the products list
        } else {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to delete product");
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to delete product",
          variant: "destructive",
        });
      }
    }
    setIsDeleteDialogOpen(false);
    setProductToDelete(null);
  };

  return (
    <VendorLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button asChild>
          <Link href="/vendor/products/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Product Management</CardTitle>
          <CardDescription>
            Manage your product catalog, update details, and monitor inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex-1">
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by stock" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in-stock">In Stock</SelectItem>
                    <SelectItem value="low-stock">Low Stock (≤10)</SelectItem>
                    <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setStockFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : isError ? (
            <div className="flex justify-center items-center h-64 text-red-500">
              Error loading products. Please try again.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-64 text-muted-foreground">
              <Package className="h-12 w-12 mb-2" />
              {searchQuery ? (
                <p>No products match your search.</p>
              ) : (
                <>
                  <p>You haven't added any products yet.</p>
                  <Button asChild className="mt-4">
                    <Link href="/vendor/products/add">Add Your First Product</Link>
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Inventory Status</TableHead>
                    <TableHead>Approval Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          {product.images && product.images[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-10 h-10 object-cover rounded-md mr-2"
                            />
                          )}
                          <span>{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{formatPrice(product.price)}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            product.stock > 10
                              ? "bg-green-500"
                              : product.stock > 0
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }
                        >
                          {product.stock}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {product.stock > 0 ? (
                          <Badge variant="outline" className="bg-green-100 text-green-800">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-red-100 text-red-800">
                            Out of Stock
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={
                            product.approvalStatus === "approved"
                              ? "bg-green-100 text-green-800"
                              : product.approvalStatus === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }
                        >
                          {product.approvalStatus === "approved" && "Approved"}
                          {product.approvalStatus === "pending" && "Pending"}
                          {product.approvalStatus === "rejected" && "Rejected"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {product.createdAt
                          ? formatDate(product.createdAt)
                          : "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {product.approvalStatus === "rejected" && product.approvalNotes && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedProduct(product);
                                setRejectionDialog(true);
                              }}
                              className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                              <MessageSquare className="mr-1 h-4 w-4" />
                              View Reason
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem 
                                onClick={() => {
                                  setProductDetailsSelected(product);
                                  setProductDetailsModalOpen(true);
                                }}
                              >
                                <Package className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/product/${product.slug}`}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View on Store
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/vendor/products/edit/${product.id}`}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(product.id)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              product from your store.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rejection Reason Dialog */}
      <Dialog open={rejectionDialog} onOpenChange={setRejectionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Product Rejected
            </DialogTitle>
            <DialogDescription>
              Your product "{selectedProduct?.name}" was rejected for the following reason:
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">Rejection Reason:</p>
              <p className="text-red-700 mt-1">
                {selectedProduct?.approvalNotes || "No specific reason provided."}
              </p>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>You can edit your product and request approval again.</p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setRejectionDialog(false);
                setSelectedProduct(null);
              }}
            >
              Close
            </Button>
            <Button
              onClick={() => reRequestApprovalMutation.mutate(selectedProduct?.id!)}
              disabled={reRequestApprovalMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {reRequestApprovalMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Requesting...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Request Approval Again
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={productDetailsSelected}
        open={productDetailsModalOpen}
        onOpenChange={(open) => {
          setProductDetailsModalOpen(open);
          if (!open) {
            setProductDetailsSelected(null);
          }
        }}
      />
    </VendorLayout>
  );
};

export default VendorProducts;