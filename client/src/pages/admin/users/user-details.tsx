import React from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { User, Order, Wishlist } from "@shared/schema";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  MapPin,
  ShoppingBag,
  Heart,
  CreditCard,
  Edit,
  Trash2,
  Plus,
  Home,
  Loader2,
  Key,
} from "lucide-react";
import { format } from "date-fns";
import { getInitials } from "@/lib/utils";
import { navigate } from "wouter/use-browser-location";
import { Link } from "wouter";

const AdminUserDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // State for edit dialog
  const [showEditDialog, setShowEditDialog] = React.useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [showPasswordResetDialog, setShowPasswordResetDialog] = React.useState(false);
  const [editForm, setEditForm] = React.useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    role: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });
  const [passwordResetForm, setPasswordResetForm] = React.useState({
    newPassword: "",
    confirmPassword: "",
  });

  const {
    data: user,
    isLoading: userLoading,
    error: userError,
  } = useQuery({
    queryKey: [`/api/admin/users/${id}`],
    queryFn: getQueryFn(),
    enabled: !!id,
  });

  const {
    data: userOrders,
    isLoading: ordersLoading,
    error: ordersError,
  } = useQuery({
    queryKey: [`/api/admin/users/${id}/orders`],
    queryFn: getQueryFn(),
    enabled: !!id,
  });

  const {
    data: userWishlist,
    isLoading: wishlistLoading,
    error: wishlistError,
  } = useQuery({
    queryKey: [`/api/admin/users/${id}/wishlist`],
    queryFn: getQueryFn(),
    enabled: !!id,
  });

  // Update form when user data loads
  React.useEffect(() => {
    if (user) {
      setEditForm({
        username: user.username || "",
        email: user.email || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        role: user.role || "customer",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zipCode || "",
        country: user.country || "",
      });
    }
  }, [user]);

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to update user");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User updated successfully",
      });
      setShowEditDialog(false);
      queryClient.invalidateQueries({ queryKey: [`/api/admin/users/${id}`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user",
        variant: "destructive",
      });
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to delete user");
      }

      return response.status === 204;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
      setShowDeleteDialog(false);
      // Navigate back to users list
      navigate(`/admin/customers`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  // Password reset mutation
  const passwordResetMutation = useMutation({
    mutationFn: async (passwordData: { newPassword: string }) => {
      const response = await fetch(`/api/admin/users/${id}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to reset password");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Password reset successfully",
      });
      setShowPasswordResetDialog(false);
      setPasswordResetForm({ newPassword: "", confirmPassword: "" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reset password",
        variant: "destructive",
      });
    },
  });

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserMutation.mutate(editForm);
  };

  const handleOpenEdit = () => {
    if (user) {
      setEditForm({
        username: user.username || "",
        email: user.email || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        role: user.role || "customer",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zipCode || "",
        country: user.country || "",
      });
      setShowEditDialog(true);
    }
  };

  const handleDeleteUser = () => {
    deleteUserMutation.mutate();
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordResetForm.newPassword !== passwordResetForm.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (passwordResetForm.newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long",
        variant: "destructive",
      });
      return;
    }

    passwordResetMutation.mutate({ newPassword: passwordResetForm.newPassword });
  };

  // Debug logging
  React.useEffect(() => {
    console.log("User ID:", id);
    console.log("User data:", user);
    console.log("User loading:", userLoading);
    console.log("User error:", userError);
  }, [id, user, userLoading, userError]);

  if (userLoading) {
    return (
      <div className="flex h-screen">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Loading user details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <UserIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              User Not Found
            </h2>
            <p className="text-gray-500">
              The requested user could not be found.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalOrderValue = Array.isArray(userOrders)
    ? userOrders.reduce(
        (sum: number, order: Order) => sum + (order.total || 0),
        0,
      )
    : 0;
  const completedOrders = Array.isArray(userOrders)
    ? userOrders.filter((order: Order) => order.status === "completed").length
    : 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "MMM dd, yyyy");
  };

  const formatPrice = (price: number) => {
    return price.toFixed(2);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="flex-1 overflow-auto">
        <div className="p-6 max-w-8xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start space-x-6">
                <Avatar className="h-20 w-20 ring-4 ring-primary/10">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-white text-2xl font-semibold">
                    {getInitials(user.firstName, user.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">
                      {user.firstName} {user.lastName}
                    </h1>
                    <Badge
                      variant={
                        user.role === "admin" ? "destructive" : "secondary"
                      }
                      className="text-sm"
                    >
                      {user.role}
                    </Badge>
                  </div>
                  <p className="text-lg text-gray-600 mb-4">{user.email}</p>
                  <div className="flex items-center gap-6 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Joined{" "}
                        {user.createdAt
                          ? format(new Date(user.createdAt), "MMM dd, yyyy")
                          : "Unknown"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        {Array.isArray(userOrders) ? userOrders.length : 0}{" "}
                        orders
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CreditCard className="h-4 w-4" />
                      <span>${totalOrderValue.toFixed(2)} spent</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleOpenEdit}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700"
                    onClick={() => setShowPasswordResetDialog(true)}
                  >
                    <Key className="h-4 w-4 mr-2" />
                    Reset Password
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Personal Details & Address */}
            <div className="lg:col-span-1 space-y-6">
              {/* Personal Details Card */}
              <Card className="shadow-sm border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-gray-900">
                          Personal Details
                        </CardTitle>
                        <CardDescription className="text-gray-600">
                          Basic information
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-start space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        Full Name
                      </p>
                      <p className="text-sm text-gray-600">
                        {user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.username || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Mail className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        Email Address
                      </p>
                      <p className="text-sm text-gray-600 break-all">
                        {user.email || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Phone className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        Phone Number
                      </p>
                      <p className="text-sm text-gray-600">
                        {user.phone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Calendar className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        Member Since
                      </p>
                      <p className="text-sm text-gray-600">
                        {user.createdAt
                          ? format(new Date(user.createdAt), "MMMM dd, yyyy")
                          : "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <UserIcon className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        Account Type
                      </p>
                      <Badge
                        variant={
                          user.role === "admin" ? "destructive" : "secondary"
                        }
                      >
                        {user.role || "customer"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Address Management Card */}
              <Card className="shadow-sm border-0 bg-gradient-to-br from-green-50 to-emerald-50">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Home className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg text-gray-900">
                          Address Management
                        </CardTitle>
                        <CardDescription className="text-gray-600">
                          Shipping addresses
                        </CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-green-600 hover:text-green-700 hover:bg-green-100"
                    ></Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {user.address ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-white/70 rounded-lg border border-green-200">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-medium text-gray-900">
                              Primary Address
                            </span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-start space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-gray-700 leading-relaxed">
                              <p className="font-medium">
                                {user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.username || "Name not provided"}
                              </p>
                              {user.address && <p>{user.address}</p>}
                              {(user.city || user.state || user.zipCode) && (
                                <p>
                                  {user.city && user.city}
                                  {user.city && user.state && ", "}
                                  {user.state && user.state}
                                  {(user.city || user.state) &&
                                    user.zipCode &&
                                    " "}
                                  {user.zipCode && user.zipCode}
                                </p>
                              )}
                              {user.country && <p>{user.country}</p>}
                            </div>
                          </div>
                          {user.phone && (
                            <div className="flex items-center space-x-2 mt-2">
                              <Phone className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-600">
                                {user.phone}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <MapPin className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="text-sm text-gray-500 mb-3">
                        No address information available
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-green-600 border-green-300 hover:bg-green-50"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Address
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="shadow-sm border-0 bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardContent className="p-4 text-center">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <ShoppingBag className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {Array.isArray(userOrders) ? userOrders.length : 0}
                    </p>
                    <p className="text-sm text-gray-600">Total Orders</p>
                  </CardContent>
                </Card>
                <Card className="shadow-sm border-0 bg-gradient-to-br from-orange-50 to-yellow-50">
                  <CardContent className="p-4 text-center">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Heart className="w-5 h-5 text-orange-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {Array.isArray(userWishlist) ? userWishlist.length : 0}
                    </p>
                    <p className="text-sm text-gray-600">Wishlist Items</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Right Column - Tabs Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="orders" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 bg-white shadow-sm border border-gray-100">
                  <TabsTrigger
                    value="orders"
                    className="data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    Order History
                  </TabsTrigger>
                  <TabsTrigger
                    value="wishlist"
                    className="data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    Wishlist
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="orders">
                  <Card className="shadow-sm border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5" />
                        Order History
                      </CardTitle>
                      <CardDescription>
                        Complete order history for this customer
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {ordersLoading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">
                            Loading orders...
                          </p>
                        </div>
                      ) : Array.isArray(userOrders) && userOrders.length > 0 ? (
                        <div className="space-y-4">
                          {userOrders.map((order: Order) => (
                            <Link key={order.id} href={`/admin/orders/${order.id}`}>
                              <div
                                className="p-4 border border-gray-100 rounded-lg hover:shadow-sm transition-shadow cursor-pointer"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-gray-900">
                                    Order #{order.id}
                                  </span>
                                  <Badge
                                    variant={
                                      order.status === "completed"
                                        ? "default"
                                        : order.status === "pending"
                                          ? "secondary"
                                          : order.status === "processing"
                                            ? "outline"
                                            : "destructive"
                                    }
                                  >
                                    {order.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm text-gray-600">
                                  <span>
                                    {order.createdAt
                                      ? format(
                                          new Date(order.createdAt),
                                          "MMM dd, yyyy",
                                        )
                                      : "Unknown"}
                                  </span>
                                  <span className="font-medium">
                                    ${(order.total || 0).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No orders found</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="wishlist">
                  <Card className="shadow-sm border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5" />
                        Wishlist
                      </CardTitle>
                      <CardDescription>
                        Items saved by this customer
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {wishlistLoading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">
                            Loading wishlist...
                          </p>
                        </div>
                      ) : Array.isArray(userWishlist) &&
                        userWishlist.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {userWishlist.map((item: any) => (
                            <div
                              key={item.id}
                              className="p-4 border border-gray-100 rounded-lg hover:shadow-sm transition-shadow"
                            >
                              <div className="flex items-center space-x-3">
                                {item.product?.imageUrl && (
                                  <img
                                    src={item.product.imageUrl}
                                    alt={item.product.name}
                                    className="w-12 h-12 object-cover rounded-md"
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-gray-900 truncate">
                                    {item.product?.name}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    ${item.product?.price.toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">
                            No wishlist items found
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit User Details</DialogTitle>
            <DialogDescription>
              Update user information and account details
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="edit-username">Username *</Label>
                <Input
                  id="edit-username"
                  type="text"
                  value={editForm.username}
                  onChange={(e) =>
                    setEditForm({ ...editForm, username: e.target.value })
                  }
                  placeholder="Enter username"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  placeholder="Enter email address"
                  required
                />
              </div>

              {/* First Name */}
              <div className="space-y-2">
                <Label htmlFor="edit-firstName">First Name</Label>
                <Input
                  id="edit-firstName"
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, firstName: e.target.value })
                  }
                  placeholder="Enter first name"
                />
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <Label htmlFor="edit-lastName">Last Name</Label>
                <Input
                  id="edit-lastName"
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lastName: e.target.value })
                  }
                  placeholder="Enter last name"
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone: e.target.value })
                  }
                  placeholder="Enter phone number"
                />
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select
                  value={editForm.role}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, role: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address Section */}
            <div className="space-y-4">
              <Separator />
              <h4 className="text-sm font-medium text-gray-900">
                Address Information
              </h4>

              <div className="grid grid-cols-1 gap-4">
                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="edit-address">Street Address</Label>
                  <Input
                    id="edit-address"
                    type="text"
                    value={editForm.address}
                    onChange={(e) =>
                      setEditForm({ ...editForm, address: e.target.value })
                    }
                    placeholder="Enter street address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-city">City</Label>
                    <Input
                      id="edit-city"
                      type="text"
                      value={editForm.city}
                      onChange={(e) =>
                        setEditForm({ ...editForm, city: e.target.value })
                      }
                      placeholder="Enter city"
                    />
                  </div>

                  {/* State */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-state">State</Label>
                    <Input
                      id="edit-state"
                      type="text"
                      value={editForm.state}
                      onChange={(e) =>
                        setEditForm({ ...editForm, state: e.target.value })
                      }
                      placeholder="Enter state"
                    />
                  </div>

                  {/* Zip Code */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-zipCode">Zip Code</Label>
                    <Input
                      id="edit-zipCode"
                      type="text"
                      value={editForm.zipCode}
                      onChange={(e) =>
                        setEditForm({ ...editForm, zipCode: e.target.value })
                      }
                      placeholder="Enter zip code"
                    />
                  </div>
                </div>

                {/* Country */}
                <div className="space-y-2">
                  <Label htmlFor="edit-country">Country</Label>
                  <Input
                    id="edit-country"
                    type="text"
                    value={editForm.country}
                    onChange={(e) =>
                      setEditForm({ ...editForm, country: e.target.value })
                    }
                    placeholder="Enter country"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowEditDialog(false)}
                disabled={updateUserMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update User
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog open={showPasswordResetDialog} onOpenChange={setShowPasswordResetDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Reset User Password</DialogTitle>
            <DialogDescription>
              Set a new password for {user?.firstName} {user?.lastName} ({user?.email})
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={passwordResetForm.newPassword}
                onChange={(e) =>
                  setPasswordResetForm({ 
                    ...passwordResetForm, 
                    newPassword: e.target.value 
                  })
                }
                placeholder="Enter new password"
                required
                minLength={6}
              />
              <p className="text-xs text-gray-500">
                Password must be at least 6 characters long
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwordResetForm.confirmPassword}
                onChange={(e) =>
                  setPasswordResetForm({ 
                    ...passwordResetForm, 
                    confirmPassword: e.target.value 
                  })
                }
                placeholder="Confirm new password"
                required
                minLength={6}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowPasswordResetDialog(false);
                  setPasswordResetForm({ newPassword: "", confirmPassword: "" });
                }}
                disabled={passwordResetMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={passwordResetMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {passwordResetMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Reset Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              user account and remove all associated data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {user && (
            <div className="py-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-red-100 text-red-600">
                      {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`
                        : user.username}
                    </p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <Badge
                      variant={
                        user.role === "admin" ? "destructive" : "secondary"
                      }
                      className="mt-1"
                    >
                      {user.role}
                    </Badge>
                  </div>
                </div>
                <div className="text-sm text-red-800 space-y-1">
                  <p className="font-medium">This will delete:</p>
                  <ul className="list-disc list-inside ml-2 space-y-0.5">
                    <li>User account and profile information</li>
                    <li>
                      Order history (
                      {Array.isArray(userOrders) ? userOrders.length : 0}{" "}
                      orders)
                    </li>
                    <li>
                      Wishlist items (
                      {Array.isArray(userWishlist) ? userWishlist.length : 0}{" "}
                      items)
                    </li>
                    <li>All associated user data</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteUserMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              disabled={deleteUserMutation.isPending}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleteUserMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminUserDetailsPage;