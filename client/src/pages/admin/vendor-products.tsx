import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Product } from "@shared/schema";
import { formatPrice, formatDate } from "@/lib/utils";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Search,
  Loader2,
  AlertCircle,
  Package,
  TrendingUp,
  Users,
  Calendar,
  Star,
  ShoppingCart,
  DollarSign,
  FileText,
  Image as ImageIcon,
} from "lucide-react";

const AdminVendorProducts = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [reviewDialog, setReviewDialog] = useState(false);
  const [productViewDialog, setProductViewDialog] = useState(false);
  const [pendingDialog, setPendingDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [approvalNotes, setApprovalNotes] = useState("");

  // Fetch vendor products
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["/api/admin/vendor-products"],
    queryFn: () =>
      fetch("/api/admin/vendor-products").then((res) => res.json()),
  });

  // Update product status mutation
  const updateProductStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
    }: {
      id: number;
      status: "approved" | "rejected";
      notes?: string;
    }) => {
      return fetch(`/api/admin/vendor-products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: status, approvalNotes: notes }),
      }).then((res) => res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/vendor-products"],
      });
      toast({
        title: "Success",
        description: "Product status updated successfully",
      });
      setReviewDialog(false);
      setSelectedProduct(null);
      setApprovalNotes("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update product status",
        variant: "destructive",
      });
    },
  });

  // Ensure products is always an array
  const productsArray = Array.isArray(products) ? products : [];

  // Filter products based on search and status
  const filteredProducts = productsArray.filter((product: Product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || product.approvalStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleApprove = (product: Product) => {
    updateProductStatusMutation.mutate({
      id: product.id,
      status: "approved",
    });
  };

  const handleReject = (product: Product) => {
    setSelectedProduct(product);
    setReviewDialog(true);
  };

  const handleReviewSubmit = (status: "approved" | "rejected") => {
    if (!selectedProduct) return;

    // Make approval/rejection reason mandatory for both actions
    if (!approvalNotes.trim()) {
      const action = status === "approved" ? "approval" : "rejection";
      toast({
        title: `${action === "approval" ? "Approval" : "Rejection"} Reason Required`,
        description: `Please provide a reason for ${status === "approved" ? "approving" : "rejecting"} this product. This helps maintain transparency and provides feedback to vendors.`,
        variant: "destructive",
      });
      return;
    }

    updateProductStatusMutation.mutate({
      id: selectedProduct.id,
      status,
      notes: approvalNotes,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case "pending":
      default:
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    }
  };

  // Helper functions
  const openProductView = (product: Product) => {
    setSelectedProduct(product);
    setProductViewDialog(true);
  };

  const openReviewDialog = (product: Product) => {
    setSelectedProduct(product);
    setReviewDialog(true);
  };

  const openPendingProducts = () => {
    setPendingDialog(true);
  };

  // Calculate statistics
  const totalProducts = productsArray.length;
  const pendingCount = productsArray.filter(
    (p) => p.approvalStatus === "pending",
  ).length;
  const approvedCount = productsArray.filter(
    (p) => p.approvalStatus === "approved",
  ).length;
  const rejectedCount = productsArray.filter(
    (p) => p.approvalStatus === "rejected",
  ).length;
  const pendingProducts = productsArray.filter(
    (p) => p.approvalStatus === "pending",
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-[f52e59]">
          Vendor Product Management
        </h1>
        <p className="text-muted-foreground mt-2">
          Review, approve and manage vendor product submissions with detailed
          insights
        </p>
      </div>
      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
              Total Products
            </CardTitle>
            <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">
              {totalProducts}
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              All vendor submissions
            </p>
          </CardContent>
        </Card>

        <Card
          className="border-0 shadow-lg bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          onClick={openPendingProducts}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Pending Approval
            </CardTitle>
            <div className="relative">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              {pendingCount > 0 && (
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center animate-pulse">
                  {pendingCount > 9 ? "9+" : pendingCount}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900 dark:text-amber-100">
              {pendingCount}
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
              Click to review pending requests
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
              Approved
            </CardTitle>
            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900 dark:text-green-100">
              {approvedCount}
            </div>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
              Live on marketplace
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700 dark:text-red-300">
              Rejected
            </CardTitle>
            <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-900 dark:text-red-100">
              {rejectedCount}
            </div>
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              Need vendor attention
            </p>
          </CardContent>
        </Card>
      </div>
      {/* Product Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Product Requests</CardTitle>
          <CardDescription>
            Review vendor product submissions and manage approvals
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Products Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No products found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product: any) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <img
                            src={product.images?.[0] || "/placeholder.svg"}
                            alt={product.name}
                            className="h-10 w-10 rounded-md object-cover"
                          />
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              SKU: {product.sku || "N/A"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {product.vendorName || "Unknown Vendor"}
                        </div>
                      </TableCell>
                      <TableCell>{formatPrice(product.price)}</TableCell>
                      <TableCell>
                        {getStatusBadge(product.approvalStatus || "pending")}
                      </TableCell>
                      <TableCell>{formatDate(product.createdAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openProductView(product)}
                          className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {/* Enhanced Product View Dialog */}
      <Dialog open={productViewDialog} onOpenChange={setProductViewDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Package className="h-5 w-5 text-blue-600" />
              Product Details & Review
            </DialogTitle>
            <DialogDescription>
              Comprehensive product information and approval management
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-6">
              {/* Product Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {selectedProduct.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Product ID: #{selectedProduct.id}
                    </p>
                    {selectedProduct.vendorName && (
                      <p className="text-sm text-blue-600 dark:text-blue-400 mt-1 font-medium">
                        Vendor: {selectedProduct.vendorName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-lg">
                        {formatPrice(selectedProduct.price)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">
                        Submitted: {formatDate(selectedProduct.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">
                        Stock: {selectedProduct.stock || "N/A"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Current Status</h4>
                    {getStatusBadge(
                      selectedProduct.approvalStatus || "pending",
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedProduct.images &&
                    selectedProduct.images.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <ImageIcon className="h-4 w-4" />
                          Product Images
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedProduct.images
                            .slice(0, 4)
                            .map((image, index) => (
                              <div
                                key={index}
                                className="aspect-square bg-gray-100 rounded-lg overflow-hidden"
                              >
                                <img
                                  src={image}
                                  alt={`Product image ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>

              <Separator />

              {/* Product Description */}
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Description
                </h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {selectedProduct.description || "No description provided"}
                </p>
              </div>

              <Separator />

              {/* Approval Notes Section */}
              {selectedProduct.approvalStatus === "pending" && (
                <div>
                  <label className="text-sm font-medium flex items-center gap-2 mb-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    Review Notes (Required) *
                  </label>
                  <Textarea
                    value={approvalNotes}
                    onChange={(e) => setApprovalNotes(e.target.value)}
                    placeholder="Please provide a reason for your approval or rejection decision (required)..."
                    className="mt-1 border-2 border-gray-300 focus:border-blue-500"
                    rows={3}
                  />
                </div>
              )}

              {/* Previous Notes */}
              {selectedProduct.approvalNotes && (
                <div>
                  <h4 className="font-medium mb-2 text-orange-700 dark:text-orange-400">
                    Previous Review Notes
                  </h4>
                  <div className="bg-orange-50 dark:bg-orange-950 p-3 rounded-lg">
                    <p className="text-sm text-orange-800 dark:text-orange-200">
                      {selectedProduct.approvalNotes}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setProductViewDialog(false)}
            >
              Close
            </Button>
            {selectedProduct?.approvalStatus === "pending" && (
              <>
                <Button
                  onClick={() => handleReviewSubmit("approved")}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={updateProductStatusMutation.isPending}
                >
                  {updateProductStatusMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  Approve Product
                </Button>
                <Button
                  onClick={() => handleReviewSubmit("rejected")}
                  variant="destructive"
                  disabled={updateProductStatusMutation.isPending}
                >
                  {updateProductStatusMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="mr-2 h-4 w-4" />
                  )}
                  Reject Product
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Pending Products Quick Review Dialog */}
      <Dialog open={pendingDialog} onOpenChange={setPendingDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Clock className="h-5 w-5 text-amber-600" />
              Pending Approvals ({pendingCount})
            </DialogTitle>
            <DialogDescription>
              Quick review and batch actions for pending product submissions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {pendingProducts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                <p>All caught up! No pending products to review.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingProducts.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{product.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                          {product.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span>{formatPrice(product.price)}</span>
                          <span>{formatDate(product.createdAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedProduct(product);
                            setPendingDialog(false);
                            setProductViewDialog(true);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedProduct(product);
                            setPendingDialog(false);
                            setReviewDialog(true);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      {/* Review Dialog */}
      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quick Review Product</DialogTitle>
            <DialogDescription>
              Review "{selectedProduct?.name}" and provide feedback
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Add reason for approval/rejection (required)"
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              rows={4}
              className="border-2 border-gray-300 focus:border-blue-500"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={() => handleReviewSubmit("approved")}
              className="bg-green-50 text-green-700 hover:bg-green-100"
              disabled={updateProductStatusMutation.isPending}
            >
              {updateProductStatusMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Approve
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleReviewSubmit("rejected")}
              disabled={updateProductStatusMutation.isPending}
            >
              {updateProductStatusMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminVendorProducts;
