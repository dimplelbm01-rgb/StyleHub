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
  Loader2,
  Search,
  MapPin,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  ShoppingBag,
  Star,
  Eye,
  Filter,
} from "lucide-react";
import { getInitials } from "@/lib/utils";

interface Customer {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string | null;
  averageOrderValue: number;
  status: string;
}

interface CustomerOrder {
  id: number;
  total: number;
  status: string;
  createdAt: string;
  itemCount: number;
  paymentStatus: string;
}

const VendorCustomers: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerDetails, setShowCustomerDetails] = useState(false);

  // Fetch customers data
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["/api/vendor/customers"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch customer orders when a customer is selected
  const { data: customerOrders = [] } = useQuery({
    queryKey: ["/api/vendor/customers", selectedCustomer?.id, "orders"],
    enabled: !!selectedCustomer,
  });

  // Filter customers by search query
  const filteredCustomers = customers?.filter((customer: Customer) =>
    customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (customer.firstName &&
      customer.firstName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (customer.lastName &&
      customer.lastName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getCustomerStatus = (customer: Customer) => {
    if (customer.totalOrders >= 10) return "VIP";
    if (customer.totalOrders >= 5) return "Regular";
    if (customer.totalOrders >= 1) return "Active";
    return "New";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount / 100);
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 fixed inset-y-0 z-50 hidden md:block">
        <VendorSidebar />
      </div>

      <div className="flex-1 md:ml-64">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Customers</h1>

          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search customers..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <Button variant="outline">Filter</Button>
                <Button variant="outline">Export</Button>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !filteredCustomers || filteredCustomers.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">
                  {searchQuery
                    ? "No customers match your search criteria."
                    : "No customers found."}
                </p>
                {searchQuery && (
                  <Button
                    variant="link"
                    onClick={() => setSearchQuery("")}
                    className="mt-2"
                  >
                    Clear search
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Customer List</CardTitle>
                <CardDescription>
                  Showing {filteredCustomers.length} customers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Orders</TableHead>
                        <TableHead>Total Spent</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCustomers.map((customer: Customer) => (
                        <TableRow key={customer.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarFallback className="bg-primary text-white">
                                  {getInitials(
                                    customer.firstName,
                                    customer.lastName
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">
                                  {customer.firstName && customer.lastName
                                    ? `${customer.firstName} ${customer.lastName}`
                                    : customer.email.split("@")[0]}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {customer.email}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <div className="flex items-center text-sm">
                                <Mail className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                <span>{customer.email}</span>
                              </div>
                              {customer.phone && (
                                <div className="flex items-center text-sm mt-1">
                                  <Phone className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                  <span>{customer.phone}</span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {customer.city && customer.state ? (
                              <div className="flex items-center text-sm">
                                <MapPin className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                <span>
                                  {customer.city}, {customer.state}
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-500 text-sm">
                                Not provided
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-center">
                              <div className="font-medium">
                                {customer.totalOrders}
                              </div>
                              {customer.lastOrderDate && (
                                <div className="text-xs text-gray-500">
                                  Last: {formatDate(customer.lastOrderDate)}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatCurrency(customer.totalSpent)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                getCustomerStatus(customer) === "VIP"
                                  ? "default"
                                  : "outline"
                              }
                            >
                              {getCustomerStatus(customer)}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(customer.createdAt)}</TableCell>
                          <TableCell>
                            <Dialog
                              open={showCustomerDetails}
                              onOpenChange={setShowCustomerDetails}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedCustomer(customer)}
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
              </CardContent>
            </Card>
          )}

          {/* Customer Details Modal */}
          <Dialog
            open={showCustomerDetails}
            onOpenChange={setShowCustomerDetails}
          >
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Customer Details</DialogTitle>
              </DialogHeader>

              {selectedCustomer && (
                <div className="space-y-6">
                  {/* Customer Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">
                          Customer Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Name
                          </label>
                          <p className="text-sm">
                            {selectedCustomer.firstName &&
                            selectedCustomer.lastName
                              ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}`
                              : "Not provided"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Email
                          </label>
                          <p className="text-sm">{selectedCustomer.email}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Phone
                          </label>
                          <p className="text-sm">
                            {selectedCustomer.phone || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-600">
                            Address
                          </label>
                          <p className="text-sm">
                            {selectedCustomer.address
                              ? `${selectedCustomer.address}, ${selectedCustomer.city}, ${selectedCustomer.state}, ${selectedCustomer.country}`
                              : "Not provided"}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">
                          Purchase Summary
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium text-gray-600">
                              Total Orders
                            </label>
                            <p className="text-2xl font-bold">
                              {selectedCustomer.totalOrders}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">
                              Total Spent
                            </label>
                            <p className="text-2xl font-bold">
                              {formatCurrency(selectedCustomer.totalSpent)}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">
                              Avg. Order Value
                            </label>
                            <p className="text-lg font-medium">
                              {formatCurrency(selectedCustomer.averageOrderValue)}
                            </p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600">
                              Customer Status
                            </label>
                            <Badge
                              variant={
                                getCustomerStatus(selectedCustomer) === "VIP"
                                  ? "default"
                                  : "outline"
                              }
                            >
                              {getCustomerStatus(selectedCustomer)}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Order History */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Recent Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Payment</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customerOrders.map((order: CustomerOrder) => (
                            <TableRow key={order.id}>
                              <TableCell>#{order.id}</TableCell>
                              <TableCell>
                                {formatDate(order.createdAt)}
                              </TableCell>
                              <TableCell>{order.itemCount} items</TableCell>
                              <TableCell>
                                {formatCurrency(order.total)}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    order.status === "completed"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {order.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    order.paymentStatus === "paid"
                                      ? "default"
                                      : "destructive"
                                  }
                                >
                                  {order.paymentStatus}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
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

export default VendorCustomers;