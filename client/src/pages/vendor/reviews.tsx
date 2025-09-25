import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import VendorSidebar from "@/components/vendor/sidebar";
import { formatDate } from "@/lib/utils";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Search,
  Star,
  MessageSquare,
  Eye,
  Filter,
  BarChart3,
  TrendingUp,
  ThumbsUp,
} from "lucide-react";
import { getInitials } from "@/lib/utils";

interface VendorReview {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  customerFirstName: string | null;
  customerLastName: string | null;
  customerEmail: string;
  productId: number;
  productName: string;
  productSlug: string;
  productImages: string[];
}

const VendorReviews: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [selectedReview, setSelectedReview] = useState<VendorReview | null>(null);
  const [showReviewDetails, setShowReviewDetails] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Fetch reviews data
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["/api/vendor/reviews"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Filter reviews by search query and rating
  const filteredReviews = reviews?.filter((review: VendorReview) => {
    const matchesSearch =
      review.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (review.customerFirstName &&
        review.customerFirstName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (review.customerLastName &&
        review.customerLastName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRating =
      ratingFilter === "all" || review.rating.toString() === ratingFilter;

    return matchesSearch && matchesRating;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedReviews = filteredReviews.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Calculate review statistics
  const totalReviews = filteredReviews?.length || 0;
  const averageRating = totalReviews > 0
    ? (filteredReviews.reduce((sum: number, review: VendorReview) => sum + review.rating, 0) / totalReviews).toFixed(1)
    : "0.0";
  const fiveStarReviews = filteredReviews?.filter((review: VendorReview) => review.rating === 5).length || 0;
  const positiveReviews = filteredReviews?.filter((review: VendorReview) => review.rating >= 4).length || 0;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  const getRatingBadgeColor = (rating: number) => {
    if (rating >= 4) return "bg-green-100 text-green-800";
    if (rating >= 3) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getCustomerName = (review: VendorReview) => {
    if (review.customerFirstName && review.customerLastName) {
      return `${review.customerFirstName} ${review.customerLastName}`;
    }
    return review.customerEmail.split("@")[0];
  };

  const getProductImage = (review: VendorReview) => {
    if (review.productImages && review.productImages.length > 0) {
      return review.productImages[0];
    }
    return null;
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 fixed inset-y-0 z-50 hidden md:block">
        <VendorSidebar />
      </div>

      <div className="flex-1 md:ml-64">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Reviews Management</h1>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">{totalReviews}</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Rating</p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold text-gray-900">{averageRating}</p>
                      <div className="flex">{renderStars(Math.round(parseFloat(averageRating)))}</div>
                    </div>
                  </div>
                  <Star className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">5-Star Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">{fiveStarReviews}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Positive Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">{positiveReviews}</p>
                    <p className="text-xs text-gray-500">4+ stars</p>
                  </div>
                  <ThumbsUp className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filter Controls */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search reviews by product, customer, or content..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="5">5 Stars</SelectItem>
                    <SelectItem value="4">4 Stars</SelectItem>
                    <SelectItem value="3">3 Stars</SelectItem>
                    <SelectItem value="2">2 Stars</SelectItem>
                    <SelectItem value="1">1 Star</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline">Export</Button>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !filteredReviews || filteredReviews.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">
                  {searchQuery || ratingFilter !== "all"
                    ? "No reviews match your search criteria."
                    : "No reviews found."}
                </p>
                {(searchQuery || ratingFilter !== "all") && (
                  <Button
                    variant="link"
                    onClick={() => {
                      setSearchQuery("");
                      setRatingFilter("all");
                    }}
                    className="mt-2"
                  >
                    Clear filters
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Reviews List</CardTitle>
                <CardDescription>
                  Showing {filteredReviews.length} reviews
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Review</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedReviews.map((review: VendorReview) => (
                        <TableRow key={review.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {getProductImage(review) && (
                                <img
                                  src={getProductImage(review)}
                                  alt={review.productName}
                                  className="w-10 h-10 rounded object-cover"
                                />
                              )}
                              <div>
                                <div className="font-medium text-sm">
                                  {review.productName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  ID: {review.productId}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary text-white text-xs">
                                  {getInitials(
                                    review.customerFirstName,
                                    review.customerLastName
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-sm">
                                  {getCustomerName(review)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {review.customerEmail}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Badge className={getRatingBadgeColor(review.rating)}>
                                {review.rating} ★
                              </Badge>
                              <div className="flex">
                                {renderStars(review.rating)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs">
                              <p className="text-sm text-gray-900 line-clamp-1">
                                {review.comment || "No comment provided"}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {formatDate(review.createdAt)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Dialog
                              open={showReviewDetails}
                              onOpenChange={setShowReviewDetails}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedReview(review)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                              </DialogTrigger>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="bg-white rounded-lg border p-4 mt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-gray-700">
                        <span>
                          Showing {startIndex + 1} to {Math.min(endIndex, filteredReviews.length)} of {filteredReviews.length} reviews
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </Button>
                        
                        <div className="flex space-x-1">
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              size="sm"
                              className="min-w-[40px]"
                              onClick={() => handlePageChange(page)}
                            >
                              {page}
                            </Button>
                          ))}
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Review Details Modal */}
          <Dialog open={showReviewDetails} onOpenChange={setShowReviewDetails}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Review Details</DialogTitle>
              </DialogHeader>

              {selectedReview && (
                <div className="space-y-6">
                  {/* Product Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Product Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        {getProductImage(selectedReview) && (
                          <img
                            src={getProductImage(selectedReview)}
                            alt={selectedReview.productName}
                            className="w-16 h-16 rounded object-cover"
                          />
                        )}
                        <div>
                          <h3 className="font-medium">{selectedReview.productName}</h3>
                          <p className="text-sm text-gray-500">
                            Product ID: {selectedReview.productId}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Customer Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Customer Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-primary text-white">
                            {getInitials(
                              selectedReview.customerFirstName,
                              selectedReview.customerLastName
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-medium">{getCustomerName(selectedReview)}</h3>
                          <p className="text-sm text-gray-500">
                            {selectedReview.customerEmail}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Review Details */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Review Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Rating</label>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getRatingBadgeColor(selectedReview.rating)}>
                            {selectedReview.rating} ★
                          </Badge>
                          <div className="flex">
                            {renderStars(selectedReview.rating)}
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Comment</label>
                        <p className="text-sm mt-1 p-3 bg-gray-50 rounded-md">
                          {selectedReview.comment || "No comment provided"}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Review Date</label>
                        <p className="text-sm mt-1">
                          {formatDate(selectedReview.createdAt)}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default VendorReviews;