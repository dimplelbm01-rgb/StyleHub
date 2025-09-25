import React, { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getInitials } from "@/lib/utils";
import {
  User,
  Settings,
  CreditCard,
  ShoppingBag,
  Heart,
  LogOut,
  Edit,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import AccountSettings from "./settings-page";
import OrdersPage from "./orders-page";
import WishlistPage from "@/pages/wishlist-page";

const AccountPage: React.FC = () => {
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<"overview" | "orders" | "wishlist" | "settings">("overview");
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    phone: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (!user) return null;

  const handleLogout = () => {
    setIsLogoutDialogOpen(true);
  };

  const confirmLogout = () => {
    logoutMutation.mutate();
    setIsLogoutDialogOpen(false);
  };

  const handleEditAddress = () => {
    setEditForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      address: user.address || "",
      city: user.city || "",
      state: user.state || "",
      zipCode: user.zipCode || "",
      country: user.country || "",
      phone: user.phone || "",
    });
    setIsEditDialogOpen(true);
  };

  const updateAddressMutation = useMutation({
    mutationFn: async (addressData: typeof editForm) => {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(addressData),
      });

      if (!response.ok) {
        throw new Error("Failed to update address");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Address updated successfully",
      });
      setIsEditDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update address",
        variant: "destructive",
      });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: null,
          city: null,
          state: null,
          zipCode: null,
          country: null,
          phone: null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete address");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Address deleted successfully",
      });
      setIsDeleteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete address",
        variant: "destructive",
      });
    },
  });

  const handleSaveAddress = () => {
    updateAddressMutation.mutate(editForm);
  };

  const handleDeleteAddress = () => {
    deleteAddressMutation.mutate();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        {/* <Link href="/">
          <Button variant="ghost" className="text-gray-600 hover:text-gray-900 p-0 mb-4">
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to Home
          </Button>
        </Link> */}
        {/* <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          {config?.siteLogo && (
            <img
              src={config.siteLogo}
              alt="Site Logo"
              className="w-8 h-8 rounded-md object-cover"
            />
          )}
          My Account
        </h1> */}
      </div>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-1/4">
          <Card>
            <CardHeader className="text-center">
              <div className="flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-2">
                  <AvatarFallback className="bg-primary text-white text-xl">
                    {getInitials(user.firstName, user.lastName)}
                  </AvatarFallback>
                </Avatar>
                <CardTitle>
                  {user.firstName} {user.lastName}
                </CardTitle>
                <CardDescription>{user.email}</CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <nav className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => setActiveSection("overview")}
                >
                  <User className="mr-2 h-5 w-5" />
                  Account Overview
                </Button>
                <Button variant="ghost" className="w-full justify-start"
                  onClick={() => setActiveSection("orders")}>
                  <ShoppingBag className="mr-2 h-5 w-5" /> My Orders
                </Button>
                <Button variant="ghost" className="w-full justify-start"
                  onClick={() => setActiveSection("wishlist")}>
                  <Heart className="mr-2 h-5 w-5" /> Wishlist
                </Button>
                <Button variant="ghost" className="w-full justify-start"
                  onClick={() => setActiveSection("settings")}>
                  <Settings className="mr-2 h-5 w-5" /> Settings
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-500"
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="mr-2 h-5 w-5" /> Logout
                </Button>
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <Tabs value={activeSection} onValueChange={(val) => setActiveSection(val as any)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="address">Address</TabsTrigger>

              {/* <TabsTrigger value="payment">Payment Methods</TabsTrigger> */}
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account Overview</CardTitle>
                  <CardDescription>
                    Your account summary and recent activity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6">
                    <div className="grid gap-2">
                      <h3 className="text-lg font-semibold">
                        Personal Information
                      </h3>
                      <div className="grid grid-cols-1 sm-grid-cols- gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            First name
                          </p>
                          <p>{user.firstName || "Not set"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Last name
                          </p>
                          <p>{user.lastName || "Not set"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p>{user.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Phone</p>
                          <p>{user.phone || "Not set"}</p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <Link href="/account/settings">
                          <Button variant="outline" size="sm">
                            Edit Information
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>Your most recent purchases</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="rounded border p-4 text-center">
                      <p className="text-muted-foreground">
                        You haven't placed any orders yet.
                      </p>
                      <Link href="/products">
                        <Button variant="link">Start Shopping</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>


            {/* Orders */}
            <TabsContent value="orders">
              <OrdersPage />
            </TabsContent>

            {/* Wishlist */}
            <TabsContent value="wishlist">
              <WishlistPage />
            </TabsContent>

            {/* Settings */}
            <TabsContent value="settings">
              <AccountSettings />
            </TabsContent>
            <TabsContent value="address" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div>
                    <CardTitle className="text-xl font-semibold">
                      Shipping Addresses
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Manage your shipping addresses
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  {/* Search Bar */}

                  <div className="space-y-4">
                    {user.address ? (
                      <>
                        {/* Default Address Card */}
                        <div className="relative">
                          <div className="address-card bg-white border-2 border-blue-200 rounded-xl p-4 sm:p-4 shadow-sm">
                            <div className="flex items-start justify-between">
                              <div className="address-card-content flex items-start space-x-3 sm:space-x-3 flex-1 pr-4">
                                <div className="flex-shrink-0 mt-1">
                                  <div className="w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center">
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full"></div>
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <h3 className="address-card-title text-sm sm:text-base font-semibold text-gray-900">
                                      {user.firstName} {user.lastName}
                                    </h3>
                                  </div>

                                  <p className="address-card-text text-xs sm:text-sm text-gray-600 leading-relaxed">
                                    {user.address}
                                  </p>
                                  <p className="address-card-text text-xs sm:text-sm text-gray-600">
                                    {user.city}, {user.state} {user.zipCode}
                                  </p>
                                  {user.phone && (
                                    <p className="address-card-text text-xs sm:text-sm text-gray-600 mt-1">
                                      {user.phone}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="address-card-actions flex items-start space-x-1 sm:space-x-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={handleEditAddress}
                                  className="h-7 w-7 sm:h-8 sm:w-8 text-gray-400 hover:text-gray-600 flex-shrink-0"
                                >
                                  <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setIsDeleteDialogOpen(true)}
                                  className="h-7 w-7 sm:h-8 sm:w-8 text-gray-400 hover:text-red-600 flex-shrink-0"
                                >
                                  <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                </Button>
                              </div>
                            </div>
                            {/* Default badge */}
                            {/* <div className="address-card-badge absolute top-2 right-16 sm:top-3 sm:right-16 bg-blue-100 text-blue-600 text-[10px] sm:text-xs font-medium px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full">
                              DEFAULT
                            </div> */}
                            {/* Location icon */}
                            {/* <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4">
                              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <div className="w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full"></div>
                              </div>
                            </div> */}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <User className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 mb-4">
                          You don't have any saved addresses.
                        </p>
                        <Link href="/account/settings">
                          <Button className="bg-primary hover:bg-primary-700 text-white">
                            Add Your First Address
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Add New Address Button */}
                  {user.address && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <Link href="/account/settings">
                        <Button variant="outline" className="w-full">
                          <User className="w-4 h-4 mr-2" />
                          Add New Address
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>


        </div>
      </div>

      {/* Edit Address Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Address</DialogTitle>
            <DialogDescription>
              Update your shipping address information
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={editForm.firstName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, firstName: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={editForm.lastName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, lastName: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={editForm.address}
                onChange={(e) =>
                  setEditForm({ ...editForm, address: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={editForm.city}
                  onChange={(e) =>
                    setEditForm({ ...editForm, city: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  value={editForm.state}
                  onChange={(e) =>
                    setEditForm({ ...editForm, state: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="zipCode">ZIP Code</Label>
                <Input
                  id="zipCode"
                  value={editForm.zipCode}
                  onChange={(e) =>
                    setEditForm({ ...editForm, zipCode: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={editForm.country}
                  onChange={(e) =>
                    setEditForm({ ...editForm, country: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveAddress}
              disabled={updateAddressMutation.isPending}
            >
              {updateAddressMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Address Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Address</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this address? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAddress}
              disabled={deleteAddressMutation.isPending}
            >
              {deleteAddressMutation.isPending
                ? "Deleting..."
                : "Delete Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Logout Confirmation Dialog */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Logout</DialogTitle>
            <DialogDescription>
              Are you sure you want to log out? You will need to sign in again to access your account.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmLogout}
              disabled={logoutMutation.isPending}
            >
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AccountPage;







