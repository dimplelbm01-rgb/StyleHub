import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, PencilIcon, Trash2Icon, EyeIcon } from "lucide-react";

export function VendorList() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [vendorToDelete, setVendorToDelete] = useState<number | null>(null);

  // Define the Vendor interface
  interface Vendor {
    id: number;
    name: string;
    slug: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    verificationStatus?: string;
    createdAt?: string;
  }

  // Fetch all vendors
  const {
    data: vendors,
    isLoading,
    error,
  } = useQuery<Vendor[]>({
    queryKey: ["/api/admin/vendors"],
    queryFn: async () => {
      const response = await fetch("/api/admin/vendors");
      if (!response.ok) {
        throw new Error(`Error fetching vendors: ${response.statusText}`);
      }
      return response.json();
    }
  });

  // Delete vendor mutation
  const deleteVendorMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/vendors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] });
      toast({
        title: "Vendor deleted",
        description: "The vendor has been deleted successfully.",
      });
      setVendorToDelete(null);
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err.message || "Failed to delete vendor",
        variant: "destructive",
      });
    },
  });

  // Handle delete confirmation
  const handleDelete = () => {
    if (vendorToDelete) {
      deleteVendorMutation.mutate(vendorToDelete);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Vendors</h2>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="border rounded-md">
          <Skeleton className="h-12 w-full" />
          {Array(5)
            .fill(null)
            .map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-md bg-red-50 text-red-500">
        <p>Error loading vendors: {(error as Error).message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Vendors</h2>
        <Button onClick={() => navigate('/admin/vendors/new')}>Add New Vendor</Button>
      </div> */}

      {vendors && vendors.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendors.map((vendor: any) => (
              <TableRow key={vendor.id}>
                <TableCell className="font-medium">{vendor.name}</TableCell>
                <TableCell>{vendor.email}</TableCell>
                <TableCell>{vendor.phone || "N/A"}</TableCell>
                <TableCell>
                  {vendor.city && vendor.state
                    ? `${vendor.city}, ${vendor.state}`
                    : "N/A"}
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      vendor.verificationStatus === "verified"
                        ? "bg-green-500"
                        : vendor.verificationStatus === "pending"
                          ? "bg-yellow-500"
                          : "bg-gray-500"
                    }
                  >
                    {vendor.verificationStatus || "Unverified"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {vendor.createdAt ? formatDate(vendor.createdAt) : "N/A"}
                </TableCell>
                <TableCell className="text-right">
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
                          console.log(`Navigating to /admin/vendors/detail/${vendor.slug}`);
                          navigate(`/admin/vendors/detail/${vendor.slug}`);
                        }}
                      >
                        <EyeIcon className="mr-2 h-4 w-4" />
                        View
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          navigate(`/admin/vendors/${vendor.id}/edit`)
                        }
                      >
                        <PencilIcon className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => setVendorToDelete(vendor.id)}
                      >
                        <Trash2Icon className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <div className="text-center p-8 border rounded-md">
          <p className="text-muted-foreground mb-4">No vendors found</p>
          <Button onClick={() => navigate("/admin/vendors/new")}>
            Add Your First Vendor
          </Button>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={vendorToDelete !== null}
        onOpenChange={(open) => !open && setVendorToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              vendor and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600"
            >
              {deleteVendorMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
