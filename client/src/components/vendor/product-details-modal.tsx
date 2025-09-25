import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Calendar, Package, DollarSign, X } from "lucide-react";
import { Product } from "@shared/schema";

interface ProductDetailsModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  open,
  onOpenChange,
}) => {
  if (!product) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "₹0.00";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(price);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return "N/A";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <DialogTitle className="text-xl font-semibold text-gray-900">
                Product Details & Review
              </DialogTitle>
              <p className="text-sm text-gray-600">
                Comprehensive product information and approval management
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Product Info */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {product.name}
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Product ID:</span>
                  <span>#{product.id}</span>
                </div>
                {product.vendorId && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Vendor:</span>
                    <span className="text-blue-600">Vendorhub</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900">
                {formatPrice(product.price)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <span className="text-gray-600">Submitted:</span>
                  <div className="font-medium">
                    {formatDate(product.createdAt)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Package className="h-4 w-4 text-gray-500" />
                <div>
                  <span className="text-gray-600">Stock:</span>
                  <div className="font-medium">{product.stock || 0}</div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Current Status</h4>
              <Badge
                className={`${getStatusColor(
                  product.approvalStatus || "pending",
                )} capitalize`}
              >
                {product.approvalStatus || "pending"}
              </Badge>
            </div>
          </div>

          {/* Right Column - Product Images */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Package className="h-5 w-5 text-gray-600" />
              <h4 className="font-medium text-gray-900">Product Images</h4>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {product.images && product.images.length > 0 ? (
                product.images.slice(0, 4).map((image, index) => (
                  <div
                    key={index}
                    className="aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50"
                  >
                    <img
                      src={image}
                      alt={`${product.name} - Image ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                ))
              ) : (
                <div className="col-span-2 aspect-square rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Package className="h-8 w-8 mx-auto mb-2" />
                    <p className="text-sm">No images available</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        {/* Description Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-5 w-5 bg-gray-600 rounded flex items-center justify-center">
              <span className="text-white text-xs">📝</span>
            </div>
            <h4 className="font-medium text-gray-900">Description</h4>
          </div>
          <div className="text-sm text-gray-700 leading-relaxed">
            {product.description || "No description provided."}
          </div>
        </div>

        {/* Additional Product Details */}
        {(product.sku || product.comparePrice) && (
          <>
            <Separator className="my-6" />
            <div className="grid grid-cols-2 gap-4 text-sm">
              {product.sku && (
                <div>
                  <span className="text-gray-600">SKU:</span>
                  <div className="font-medium">{product.sku}</div>
                </div>
              )}
              {product.comparePrice && (
                <div>
                  <span className="text-gray-600">Compare Price:</span>
                  <div className="font-medium">
                    {formatPrice(product.comparePrice)}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Footer Actions */}
        <div className="flex justify-end pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="px-6"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailsModal;
