import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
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
import { Pencil, Trash, Plus } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

// Coupon type definition
interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minimumPurchase: number | null;
  maximumDiscount: number | null;
  productId: number | null;
  validFrom: string;
  validTo: string;
  usageLimit: number | null;
  usageCount: number;
  active: boolean;
  createdAt: string;
}

export default function CouponsPage() {
  const [_, navigate] = useLocation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCouponId, setSelectedCouponId] = useState<number | null>(null);

  // Fetch coupons data
  const { data: coupons, isLoading, error } = useQuery<Coupon[]>({
    queryKey: ["/api/admin/coupons"],
    queryFn: async () => {
      const response = await fetch("/api/admin/coupons", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch coupons');
      }
      
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 3,
    refetchOnWindowFocus: false,
  });

  // Delete coupon handler
  const handleDeleteConfirm = async () => {
    if (selectedCouponId) {
      try {
        await apiRequest("DELETE", `/api/admin/coupons/${selectedCouponId}`);
        
        // Invalidate coupon queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["/api/admin/coupons"] });
        setShowDeleteDialog(false);
      } catch (error) {
        console.error("Error deleting coupon:", error);
      }
    }
  };

  const openDeleteDialog = (id: number) => {
    setSelectedCouponId(id);
    setShowDeleteDialog(true);
  };

  // Format discount for display
  const formatDiscount = (coupon: Coupon) => {
    if (coupon.discountType === "percentage") {
      return `${coupon.discountValue}%`;
    } else {
      return `$${coupon.discountValue.toFixed(2)}`;
    }
  };

  // Calculate status based on dates and active flag
  const getCouponStatus = (coupon: Coupon) => {
    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validTo = new Date(coupon.validTo);

    if (!coupon.active) {
      return { label: "Inactive", variant: "destructive" as const };
    } else if (now < validFrom) {
      return { label: "Scheduled", variant: "warning" as const };
    } else if (now > validTo) {
      return { label: "Expired", variant: "destructive" as const };
    } else {
      return { label: "Active", variant: "success" as const };
    }
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading coupons...</div>;
  }

  if (error) {
    return (
      <div className="text-red-500 p-4">
        Error loading coupons. Please try again.
      </div>
    );
  }

  return (
    <div className="container px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Button asChild>
          <Link href="/admin/coupons/add">
            <Plus className="mr-2 h-4 w-4" /> Add Coupon
          </Link>
        </Button>
      </div>

      {coupons && coupons.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Code</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Valid Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => {
                const status = getCouponStatus(coupon);
                return (
                  <TableRow key={coupon.id}>
                    <TableCell className="font-medium">{coupon.code}</TableCell>
                    <TableCell>
                      {coupon.description || "No description"}
                      {coupon.productId && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Product specific
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{formatDiscount(coupon)}</TableCell>
                    <TableCell>
                      <div>
                        {format(new Date(coupon.validFrom), "MMM d, yyyy")}
                      </div>
                      <div>to</div>
                      <div>{format(new Date(coupon.validTo), "MMM d, yyyy")}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      {coupon.usageCount}
                      {coupon.usageLimit && (
                        <span> / {coupon.usageLimit}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => navigate(`/admin/coupons/edit/${coupon.id}`)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => openDeleteDialog(coupon.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center p-8 border rounded-md">
          <p className="text-muted-foreground">No coupons found.</p>
          <Button asChild className="mt-4">
            <Link href="/admin/coupons/add">Add your first coupon</Link>
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the coupon. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}