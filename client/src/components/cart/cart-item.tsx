import React, { useState } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CartItemWithProduct } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface CartItemProps {
  item: CartItemWithProduct;
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(item.quantity);

  // Update quantity mutation
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: number; quantity: number }) => {
      const res = await apiRequest("PUT", `/api/cart/${id}`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error: Error) => {
      // Reset to previous quantity on error
      setQuantity(item.quantity);
      toast({
        title: "Error",
        description: `Failed to update quantity: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Remove item mutation
  const removeItemMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Item removed",
        description: `${item.product.name} has been removed from your cart.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to remove item: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > (item.product.stock || 10)) return;

    setQuantity(newQuantity);
    updateQuantityMutation.mutate({ id: item.id, quantity: newQuantity });
  };

  const handleRemoveItem = () => {
    removeItemMutation.mutate(item.id);
  };

  return (
    <div className="flex flex-col sm:flex-row py-4 border-b">
      {/* Product Image */}
      <div className="flex sm:block">
        <div className="w-20 h-20 sm:w-24 sm:h-24 mr-4 sm:mr-4 flex-shrink-0">
          <Link href={`/product/${item.product.slug}`}>
            <img
              src={
                item.variantImage
                  ? item.variantImage.toString()
                  : item.product.images && item.product.images.length > 0
                    ? item.product.images[0]
                    : "https://placehold.co/240x240/png?text=Product"
              }
              alt={item.product.name}
              className="w-full h-full object-cover rounded"
            />
          </Link>
        </div>

        {/* Mobile: Product info alongside image */}
        <div className="flex-1 sm:hidden">
          <Link
            href={`/product/${item.product.slug}`}
            className="font-medium text-black text-sm leading-tight"
          >
            {item.product.name}
          </Link>
          <div className="text-sm text-gray-500 mt-1">
            {formatPrice(item.product.price)} each
          </div>

          {/* Variant info on mobile */}
          {(item.variantColor || item.variantSize) && (
            <div className="flex gap-1 mt-1">
              {item.variantColor && (
                <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                  {item.variantColor}
                </span>
              )}
              {item.variantSize && (
                <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                  {item.variantSize}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Product Details */}
      <div className="flex-1 hidden sm:flex sm:flex-col sm:justify-between">
        <div className="flex justify-between mb-2">
          <Link
            href={`/product/${item.product.slug}`}
            className="font-medium text-black"
          >
            {item.product.name}
          </Link>
          <div className="font-medium text-black">
            {formatPrice(item.product.price * quantity)}
          </div>
        </div>

        <div className="text-sm text-gray-500 mb-2">
          {/* Display variant information (size and color) if available */}
          {(item.variantColor || item.variantSize) && (
            <div className="flex gap-2 mb-1 text-xs">
              {item.variantColor && (
                <span className="bg-gray-100 px-2 py-1 rounded">
                  Color: {item.variantColor}
                </span>
              )}
              {item.variantSize && (
                <span className="bg-gray-100 px-2 py-1 rounded">
                  Size: {item.variantSize}
                </span>
              )}
            </div>
          )}
          {item.product.description && (
            <p className="truncate">
              {item.product.description.substring(0, 60)}...
            </p>
          )}
        </div>

        <div className="flex items-end justify-between flex-wrap gap-4">
          {/* Price and Quantity */}
          <div>
            <div className="text-sm text-gray-500">
              {formatPrice(item.product.price)} each
            </div>

            <div className="flex items-center mt-2">
              <button
                className="w-10 h-10 rounded-l border border-gray-300 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 1 || updateQuantityMutation.isPending}
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) =>
                  handleQuantityChange(parseInt(e.target.value) || 1)
                }
                className="w-16 h-10 border-t border-b text-center border-gray-300 [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
                disabled={updateQuantityMutation.isPending}
              />
              <button
                className="w-10 h-10 rounded-r border border-gray-300 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={
                  quantity >= (item.product.stock || 10) ||
                  updateQuantityMutation.isPending
                }
              >
                +
              </button>
            </div>
          </div>

          {/* Remove Button */}
          <Button
            variant="outline"
            size="sm"
            className="text-red-500 border-red-200 hover:bg-red-50 h-10"
            onClick={handleRemoveItem}
            disabled={removeItemMutation.isPending}
          >
            <Trash2 size={16} className="mr-2" />
            <span>
              {removeItemMutation.isPending ? "Removing..." : "Remove"}
            </span>
          </Button>
        </div>
      </div>

      {/* Mobile: Quantity and actions */}
      <div className="flex justify-between items-center mt-3 sm:hidden">
        <div className="flex items-center">
          <button
            className="w-8 h-8 rounded-l border border-gray-300 flex items-center justify-center bg-gray-50"
            onClick={() => handleQuantityChange(quantity - 1)}
            disabled={quantity <= 1 || updateQuantityMutation.isPending}
          >
            -
          </button>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) =>
              handleQuantityChange(parseInt(e.target.value) || 1)
            }
            className="w-12 h-8 border-t border-b text-center border-gray-300 [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
            disabled={updateQuantityMutation.isPending}
          />
          <button
            className="w-8 h-8 rounded-r border border-gray-300 flex items-center justify-center bg-gray-50"
            onClick={() => handleQuantityChange(quantity + 1)}
            disabled={
              quantity >= (item.product.stock || 10) ||
              updateQuantityMutation.isPending
            }
          >
            +
          </button>
        </div>

        <div className="text-right">
          <div className="font-medium text-black">
            {formatPrice(item.product.price * quantity)}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="text-red-500 border-red-200 hover:bg-red-50 h-8 px-2 mt-1"
            onClick={handleRemoveItem}
            disabled={removeItemMutation.isPending}
          >
            <Trash2 size={14} className="mr-1" />
            <span className="text-xs">
              {removeItemMutation.isPending ? "Removing" : "Remove"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
