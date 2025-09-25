import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { getQueryFn } from "@/lib/queryClient";
import { User } from "@shared/schema";
import AdminSidebar from "@/components/admin/sidebar";
import { formatDate, cn } from "@/lib/utils";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Search,
  Mail,
  MapPin,
  Phone,
  Filter,
  Download,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Users,
  UserPlus,
  Crown,
  Star,
  Clock,
  UserX,
  TrendingUp,
  Calendar,
  DollarSign,
  ShoppingCart,
  X,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  BarChart3,
  Target,
  Repeat,
  Globe,
  Activity,
  Timer,
  PieChart,
  RefreshCw,
} from "lucide-react";
import { getInitials } from "@/lib/utils";
import { format } from "date-fns";
import { Link } from "wouter";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const AdminCustomersPage: React.FC = () => {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSegment, setSelectedSegment] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Advanced filters toggle
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Date range filters
  const [registrationDateRange, setRegistrationDateRange] = useState<{
    from?: Date;
    to?: Date;
  }>({});
  const [lastActivityDateRange, setLastActivityDateRange] = useState<{
    from?: Date;
    to?: Date;
  }>({});
  const [lastPurchaseDateRange, setLastPurchaseDateRange] = useState<{
    from?: Date;
    to?: Date;
  }>({});

  // Advanced filters
  const [orderCountFilter, setOrderCountFilter] = useState("all");
  const [totalSpentFilter, setTotalSpentFilter] = useState("all");
  const [avgOrderValueFilter, setAvgOrderValueFilter] = useState("all");
  const [frequencyFilter, setFrequencyFilter] = useState("all");
  const [purchasedCategoriesFilter, setPurchasedCategoriesFilter] = useState<
    string[]
  >([]);

  // Location filters
  const [cityFilter, setCityFilter] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  // Create customer modal state
  const [showCreateCustomer, setShowCreateCustomer] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  // Add state for password visibility
  const [showPassword, setShowPassword] = useState(false);

  // Edit customer modal state
  const [showEditCustomer, setShowEditCustomer] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<User | null>(null);
  const [editCustomerData, setEditCustomerData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  // Delete customer dialog state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<User | null>(null);

  // Fetch all users
  const { data: customers, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    queryFn: getQueryFn({ on401: "throw" }),
  });
  console.log("customers",customers)

  // Fetch all orders for customer analysis
  const { data: allOrders = [] } = useQuery({
    queryKey: ["/api/admin/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch all categories for category filter
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/admin/categories"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch customer analytics data
  const { data: customerAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/admin/customer-analytics/overview", selectedSegment],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  // Fetch cohort analysis data
  const { data: cohortData, isLoading: cohortLoading } = useQuery({
    queryKey: ["/api/admin/customer-analytics/cohorts"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Create customer mutation
  const createCustomerMutation = useMutation({
    mutationFn: async (customerData: typeof newCustomerData) => {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...customerData,
          role: "customer",
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to create customer");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowCreateCustomer(false);
      setNewCustomerData({
        username: "",
        email: "",
        password: "",
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
      });
      toast({
        title: "Success",
        description: "Customer created successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create customer",
        variant: "destructive",
      });
    },
  });

  // Edit customer mutation
  const editCustomerMutation = useMutation({
    mutationFn: async ({
      id,
      customerData,
    }: {
      id: number;
      customerData: typeof editCustomerData;
    }) => {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(customerData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to update customer");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowEditCustomer(false);
      setEditingCustomer(null);
      setEditCustomerData({
        username: "",
        email: "",
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
      });
      toast({
        title: "Success",
        description: "Customer updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update customer",
        variant: "destructive",
      });
    },
  });

  // Delete customer mutation
  const deleteCustomerMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Failed to delete customer");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setShowDeleteDialog(false);
      setCustomerToDelete(null);
      toast({
        title: "Success",
        description: "Customer deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete customer",
        variant: "destructive",
      });
    },
  });

  // Helper function to check if user joined this month
  const joinedThisMonth = (customer: User) => {
    const now = new Date();
    const joinDate = new Date(customer.createdAt);
    return (
      joinDate.getFullYear() === now.getFullYear() &&
      joinDate.getMonth() === now.getMonth()
    );
  };

  // Helper function to get customer order statistics
  const getCustomerStats = (customer: User) => {
    const customerOrders = allOrders.filter(
      (order) => order.userId === customer.id,
    );
    const orderCount = customerOrders.length;
    const totalSpent = customerOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );
    const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;

    // Calculate frequency (orders per month since first order)
    const firstOrder = customerOrders.sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )[0];
    const lastOrder = customerOrders.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0];

    let frequency = 0;
    if (firstOrder && lastOrder && orderCount > 1) {
      const monthsDiff = Math.max(
        1,
        (new Date(lastOrder.createdAt).getTime() -
          new Date(firstOrder.createdAt).getTime()) /
          (1000 * 60 * 60 * 24 * 30),
      );
      frequency = orderCount / monthsDiff;
    }

    return {
      orderCount,
      totalSpent,
      avgOrderValue,
      frequency,
      lastPurchaseDate: lastOrder ? new Date(lastOrder.createdAt) : null,
      firstPurchaseDate: firstOrder ? new Date(firstOrder.createdAt) : null,
    };
  };

  // Customer segmentation logic using real order data
  const getCustomerSegment = (customer: User) => {

    const now = new Date();
    const joinDate = new Date(customer.createdAt);
    const daysSinceJoin = Math.floor(
      (now.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Get real order data for this customer
    const stats = getCustomerStats(customer);
    const { orderCount, totalSpent } = stats;

    // New Customers: Users with no previous orders
    if (orderCount === 0) return "new";

    // VIP Customers: Users with 10+ orders and $5000+ spent
    if (orderCount >= 10 && totalSpent >= 5000) return "vip";

    // Regular Customers: Users with 5+ orders
    if (orderCount >= 5) return "regular";

    // Recent Customers: Users who joined within 30 days and have some orders
    if (daysSinceJoin <= 30 && orderCount > 0) return "recent";

    // Inactive Customers: Users with 90+ days since joining and low order count (less than 3)
    if (daysSinceJoin > 90 && orderCount < 3) return "inactive";

    // Active Customers: Users with regular engagement (default for others)
    return "active";
  };

  const getSegmentLabel = (segment: string) => {
    switch (segment) {
      case "new":
        return "New Customers";
      case "vip":
        return "VIP Customers";
      case "regular":
        return "Regular Customers";
      case "recent":
        return "Recent Customers";
      case "inactive":
        return "Inactive Customers";
      case "active":
        return "Active Customers";
      default:
        return "All Customers";
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case "new":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "vip":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "regular":
        return "bg-green-100 text-green-800 border-green-200";
      case "recent":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "inactive":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "active":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSegmentIcon = (segment: string) => {
    switch (segment) {
      case "new":
        return <UserPlus className="h-5 w-5" />;
      case "vip":
        return <Crown className="h-5 w-5" />;
      case "regular":
        return <Star className="h-5 w-5" />;
      case "recent":
        return <Clock className="h-5 w-5" />;
      case "inactive":
        return <UserX className="h-5 w-5" />;
      case "active":
        return <TrendingUp className="h-5 w-5" />;
      default:
        return <Users className="h-5 w-5" />;
    }
  };

  const getSegmentDescription = (segment: string) => {
    switch (segment) {
      case "new":
        return "Haven't placed any orders yet";
      case "vip":
        return "High-value customers with 10+ orders and $5000+ spent";
      case "regular":
        return "Loyal customers with 5+ orders";
      case "recent":
        return "Joined within the last 30 days";
      case "inactive":
        return "Low engagement, 90+ days old with <3 orders";
      case "active":
        return "Regular engagement and activity";
      default:
        return "All registered customers";
    }
  };

  // Calculate segment counts and percentages
  const segmentData = useMemo(() => {
    if (!customers || !allOrders) return {};

    const customerUsers = customers.filter((u) => u.role === "customer");
    const totalCustomers = customerUsers.length;

    const segments = {
      all: customerUsers.length,
      new: customerUsers.filter((u) => getCustomerSegment(u) === "new").length,
      vip: customerUsers.filter((u) => getCustomerSegment(u) === "vip").length,
      regular: customerUsers.filter((u) => getCustomerSegment(u) === "regular")
        .length,
      recent: customerUsers.filter((u) => getCustomerSegment(u) === "recent")
        .length,
      inactive: customerUsers.filter(
        (u) => getCustomerSegment(u) === "inactive",
      ).length,
      active: customerUsers.filter((u) => getCustomerSegment(u) === "active")
        .length,
    };

    console.log("segments dta ",segments)

    // Calculate percentages
    const percentages = Object.keys(segments).reduce(
      (acc, key) => {
        acc[key] =
          totalCustomers > 0
            ? Math.round((segments[key] / totalCustomers) * 100)
            : 0;
        return acc;
      },
      {} as Record<string, number>,
    );

    return { counts: segments, percentages, totalCustomers };
  }, [customers, allOrders]);

  // Filter and sort customers
  const filteredAndSortedCustomers = useMemo(() => {
    if (!customers) return [];

    let filtered = customers.filter((user) => {
      if (user.role !== "customer") return false;

      const matchesSearch =
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.firstName &&
          user.firstName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (user.lastName &&
          user.lastName.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSegment =
        selectedSegment === "all" ||
        getCustomerSegment(user) === selectedSegment;

      // Registration date filter
      const registrationDate = new Date(user.createdAt);
      const matchesRegistrationDate =
        (!registrationDateRange.from ||
          registrationDate >= registrationDateRange.from) &&
        (!registrationDateRange.to ||
          registrationDate <= registrationDateRange.to);

      // Last activity date filter (using updatedAt as proxy for last activity)
      const lastActivityDate = new Date(user.updatedAt || user.createdAt);
      const matchesLastActivityDate =
        (!lastActivityDateRange.from ||
          lastActivityDate >= lastActivityDateRange.from) &&
        (!lastActivityDateRange.to ||
          lastActivityDate <= lastActivityDateRange.to);

      // Get customer statistics for advanced filtering
      const stats = getCustomerStats(user);

      // Last purchase date filter - only apply if both dates are set
      const matchesLastPurchaseDate = (() => {
        if (!lastPurchaseDateRange.from && !lastPurchaseDateRange.to)
          return true;
        if (!stats.lastPurchaseDate) return false; // No purchase history

        const lastPurchase = stats.lastPurchaseDate;
        const matchesFrom =
          !lastPurchaseDateRange.from ||
          lastPurchase >= lastPurchaseDateRange.from;
        const matchesTo =
          !lastPurchaseDateRange.to || lastPurchase <= lastPurchaseDateRange.to;

        return matchesFrom && matchesTo;
      })();

      // Order count filter
      const matchesOrderCount = (() => {
        if (orderCountFilter === "all") return true;
        switch (orderCountFilter) {
          case "0":
            return stats.orderCount === 0;
          case "1-5":
            return stats.orderCount >= 1 && stats.orderCount <= 5;
          case "6-10":
            return stats.orderCount >= 6 && stats.orderCount <= 10;
          case "11-20":
            return stats.orderCount >= 11 && stats.orderCount <= 20;
          case "20+":
            return stats.orderCount > 20;
          default:
            return true;
        }
      })();

      // Total spent filter
      const matchesTotalSpent = (() => {
        if (totalSpentFilter === "all") return true;
        switch (totalSpentFilter) {
          case "0":
            return stats.totalSpent === 0;
          case "1-1000":
            return stats.totalSpent > 0 && stats.totalSpent <= 1000;
          case "1001-5000":
            return stats.totalSpent > 1000 && stats.totalSpent <= 5000;
          case "5001-10000":
            return stats.totalSpent > 5000 && stats.totalSpent <= 10000;
          case "10000+":
            return stats.totalSpent > 10000;
          default:
            return true;
        }
      })();

      // Average order value filter
      const matchesAvgOrderValue = (() => {
        if (avgOrderValueFilter === "all") return true;
        if (stats.orderCount === 0) return avgOrderValueFilter === "0-500"; // No orders = 0 AOV

        switch (avgOrderValueFilter) {
          case "0-500":
            return stats.avgOrderValue >= 0 && stats.avgOrderValue <= 500;
          case "501-1000":
            return stats.avgOrderValue > 500 && stats.avgOrderValue <= 1000;
          case "1001-2000":
            return stats.avgOrderValue > 1000 && stats.avgOrderValue <= 2000;
          case "2000+":
            return stats.avgOrderValue > 2000;
          default:
            return true;
        }
      })();

      // Frequency filter (orders per month)
      const matchesFrequency = (() => {
        if (frequencyFilter === "all") return true;
        if (stats.orderCount === 0) return frequencyFilter === "low"; // No orders = low frequency

        switch (frequencyFilter) {
          case "low":
            return stats.frequency < 0.5; // Less than 0.5 orders per month
          case "medium":
            return stats.frequency >= 0.5 && stats.frequency < 2; // 0.5-2 orders per month
          case "high":
            return stats.frequency >= 2; // 2+ orders per month
          default:
            return true;
        }
      })();

      // Location filters
      const matchesCity =
        !cityFilter || (user.city && user.city === cityFilter);
      const matchesState =
        !stateFilter || (user.state && user.state === stateFilter);

      return (
        matchesSearch &&
        matchesSegment &&
        matchesRegistrationDate &&
        matchesLastActivityDate &&
        matchesLastPurchaseDate &&
        matchesOrderCount &&
        matchesTotalSpent &&
        matchesAvgOrderValue &&
        matchesFrequency &&
        matchesCity &&
        matchesState
      );
    });

    // Sort customers
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "name":
          aValue = `${a.firstName || ""} ${a.lastName || ""}`.trim();
          bValue = `${b.firstName || ""} ${b.lastName || ""}`.trim();
          break;
        case "email":
          aValue = a.email;
          bValue = b.email;
          break;
        case "createdAt":
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        default:
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [
    customers,
    searchQuery,
    selectedSegment,
    sortBy,
    sortOrder,
    registrationDateRange,
    lastActivityDateRange,
    lastPurchaseDateRange,
    orderCountFilter,
    totalSpentFilter,
    avgOrderValueFilter,
    frequencyFilter,
    purchasedCategoriesFilter,
    cityFilter,
    stateFilter,
    allOrders,
  ]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedCustomers.length / pageSize);
  const paginatedCustomers = filteredAndSortedCustomers.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const renderSortIcon = (column: string) => {
    return (
      <ArrowUpDown
        className={`ml-1 h-4 w-4 ${
          sortBy === column ? "opacity-100" : "opacity-40"
        }`}
      />
    );
  };

  // Function to get active filters count
  const getActiveFiltersCount = () => {
    let count = 0;
    if (registrationDateRange.from || registrationDateRange.to) count++;
    if (lastActivityDateRange.from || lastActivityDateRange.to) count++;
    if (lastPurchaseDateRange.from || lastPurchaseDateRange.to) count++;
    if (orderCountFilter !== "all") count++;
    if (totalSpentFilter !== "all") count++;
    if (avgOrderValueFilter !== "all") count++;
    if (frequencyFilter !== "all") count++;
    if (purchasedCategoriesFilter.length > 0) count++;
    if (cityFilter) count++;
    if (stateFilter) count++;
    return count;
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedSegment("all");
    setRegistrationDateRange({});
    setLastActivityDateRange({});
    setLastPurchaseDateRange({});
    setOrderCountFilter("all");
    setTotalSpentFilter("all");
    setAvgOrderValueFilter("all");
    setFrequencyFilter("all");
    setPurchasedCategoriesFilter([]);
    setCityFilter("");
    setStateFilter("");
    setShowAdvancedFilters(false); // Hide advanced filters panel
    setPage(1);
  };

  // Handle create customer
  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (
      !newCustomerData.username ||
      !newCustomerData.email ||
      !newCustomerData.password
    ) {
      toast({
        title: "Error",
        description:
          "Please fill in all required fields (username, email, password)",
        variant: "destructive",
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newCustomerData.email)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    createCustomerMutation.mutate(newCustomerData);
  };

  // Handle edit customer
  const handleEditCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingCustomer) return;

    // Basic validation
    if (!editCustomerData.username || !editCustomerData.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields (username, email)",
        variant: "destructive",
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editCustomerData.email)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    editCustomerMutation.mutate({
      id: editingCustomer.id,
      customerData: editCustomerData,
    });
  };

  // Export customers to CSV
  const exportToCSV = () => {
    try {
      const csvHeaders = [
        "ID",
        "Username",
        "Email",
        "First Name",
        "Last Name",
        "Phone",
        "Address",
        "City",
        "State",
        "Zip Code",
        "Country",
        "Segment",
        "Joined Date",
      ];

      const csvRows = filteredAndSortedCustomers.map((customer) => {
        const segment = getCustomerSegment(customer);
        return [
          customer.id,
          customer.username || "",
          customer.email || "",
          customer.firstName || "",
          customer.lastName || "",
          customer.phone || "",
          customer.address || "",
          customer.city || "",
          customer.state || "",
          customer.zipCode || "",
          customer.country || "",
          getSegmentLabel(segment),
          formatDate(customer.createdAt),
        ];
      });

      const csvContent = [csvHeaders, ...csvRows]
        .map((row) => row.map((field) => `"${field}"`).join(","))
        .join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `customers_${selectedSegment}_${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  // Action handlers
  const handleViewProfile = (user: User) => {
    // Navigate to admin user details page
    navigate(`/admin/customers/${user.id}`);
  };

  const handleEditCustomer = (user: User) => {
    setEditingCustomer(user);
    setEditCustomerData({
      username: user.username || "",
      email: user.email || "",
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "",
      state: user.state || "",
      zipCode: user.zipCode || "",
      country: user.country || "",
    });
    setShowEditCustomer(true);
  };

  const handleViewOrders = (user: User) => {
    // Implement view orders logic
    console.log("View Orders:", user);
    toast({
      title: "View Orders",
      description: `View orders for ${user.username}`,
    });
  };

  const handleDeleteCustomer = (user: User) => {
    setCustomerToDelete(user);
    setShowDeleteDialog(true);
  };

  const confirmDeleteCustomer = () => {
    if (customerToDelete) {
      deleteCustomerMutation.mutate(customerToDelete.id);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="flex-1">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Customer Management & Analytics
              </h1>
              <p className="text-gray-600 mt-1">
                Comprehensive customer behavior analysis and relationship
                management
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => setShowCreateCustomer(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Create New Customer
              </Button>
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Analytics Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Customer Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics Report</TabsTrigger>
              <TabsTrigger value="cohorts">Cohort Analysis</TabsTrigger>
            </TabsList>

            {/* Analytics Dashboard Tab */}
            <TabsContent value="analytics" className="space-y-6">
              {analyticsLoading ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : customerAnalytics ? (
                <>
                  {/* Key Metrics Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-700">
                              Customer Lifetime Value
                            </p>
                            <p className="text-2xl font-bold text-blue-900">
                              ₹
                              {customerAnalytics.summary.averageCLV?.toLocaleString() ||
                                0}
                            </p>
                            <p className="text-xs text-blue-600 mt-1">
                              Average CLV
                            </p>
                          </div>
                          <div className="p-3 bg-blue-200 rounded-full">
                            <TrendingUp className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-700">
                              Customer Acquisition Cost
                            </p>
                            <p className="text-2xl font-bold text-green-900">
                              ₹
                              {customerAnalytics.summary.cac?.toLocaleString() ||
                                0}
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                              Cost per customer
                            </p>
                          </div>
                          <div className="p-3 bg-green-200 rounded-full">
                            <Target className="h-5 w-5 text-green-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-purple-700">
                              Customer Retention Rate
                            </p>
                            <p className="text-2xl font-bold text-purple-900">
                              {customerAnalytics.summary.retentionRate?.toFixed(
                                1,
                              ) || 0}
                              %
                            </p>
                            <p className="text-xs text-purple-600 mt-1">
                              Repeat customers
                            </p>
                          </div>
                          <div className="p-3 bg-purple-200 rounded-full">
                            <Repeat className="h-5 w-5 text-purple-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-orange-700">
                              Avg Time Between Orders
                            </p>
                            <p className="text-2xl font-bold text-orange-900">
                              {customerAnalytics.summary.avgTimeBetweenOrders ||
                                0}{" "}
                              days
                            </p>
                            <p className="text-xs text-orange-600 mt-1">
                              Purchase cycle
                            </p>
                          </div>
                          <div className="p-3 bg-orange-200 rounded-full">
                            <Timer className="h-5 w-5 text-orange-600" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* New vs Returning Customers */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          New vs Returning Customers
                        </CardTitle>
                        <CardDescription>
                          Customer acquisition breakdown
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <span className="text-sm">New Customers</span>
                            </div>
                            <span className="font-semibold">
                              {customerAnalytics.summary.newCustomers || 0}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span className="text-sm">
                                Returning Customers
                              </span>
                            </div>
                            <span className="font-semibold">
                              {customerAnalytics.summary.returningCustomers ||
                                0}
                            </span>
                          </div>
                          <div className="mt-4">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{
                                  width: `${
                                    ((customerAnalytics.summary.newCustomers ||
                                      0) /
                                      ((customerAnalytics.summary
                                        .newCustomers || 0) +
                                        (customerAnalytics.summary
                                          .returningCustomers || 0))) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Purchase Frequency Patterns */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Activity className="h-5 w-5" />
                          Purchase Frequency Patterns
                        </CardTitle>
                        <CardDescription>
                          Customer engagement levels
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">High Frequency</span>
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700"
                            >
                              {customerAnalytics.frequencyPatterns?.high || 0}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">
                              Medium Frequency (0.5-1/month)
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-yellow-50 text-yellow-700"
                            >
                              {customerAnalytics.frequencyPatterns?.medium || 0}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">
                              Low Frequency (&lt;0.5/month)
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-red-50 text-red-700"
                            >
                              {customerAnalytics.frequencyPatterns?.low || 0}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Top Customers by Revenue */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Crown className="h-5 w-5" />
                        Top Customers by Revenue
                      </CardTitle>
                      <CardDescription>Highest value customers</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Customer</TableHead>
                              <TableHead>Orders</TableHead>
                              <TableHead>Total Revenue</TableHead>
                              <TableHead>Avg Order Value</TableHead>
                              <TableHead>CLV</TableHead>
                              <TableHead>Last Order</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {customerAnalytics.topCustomers
                              ?.slice(0, 10)
                              .map((customer, index) => (
                                <TableRow key={customer.customerId}>
                                  <TableCell>
                                    <div className="flex items-center gap-3">
                                      <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                                        {index + 1}
                                      </div>
                                      <div>
                                        <div className="font-medium">
                                          {customer.customerName}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          ID: {customer.customerId}
                                        </div>
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell>{customer.orderCount}</TableCell>
                                  <TableCell>
                                    ₹{customer.totalRevenue?.toLocaleString()}
                                  </TableCell>
                                  <TableCell>
                                    ₹{customer.avgOrderValue?.toLocaleString()}
                                  </TableCell>
                                  <TableCell>
                                    ₹{customer.clv?.toLocaleString()}
                                  </TableCell>
                                  <TableCell>
                                    {customer.lastOrderDate
                                      ? formatDate(customer.lastOrderDate)
                                      : "N/A"}
                                  </TableCell>
                                </TableRow>
                              ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Geographic Distribution and Segment Performance */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Globe className="h-5 w-5" />
                          Geographic Distribution
                        </CardTitle>
                        <CardDescription>Customer locations</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {customerAnalytics.geographicDistribution
                            ?.slice(0, 8)
                            .map((location, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between"
                              >
                                <span className="text-sm">
                                  {location.location}
                                </span>
                                <div className="flex items-center gap-2">
                                  <div className="w-16 bg-gray-200 rounded-full h-2">
                                    <div
                                      className="bg-blue-500 h-2 rounded-full"
                                      style={{
                                        width: `${(location.count / (customerAnalytics.geographicDistribution?.[0]?.count || 1)) * 100}%`,
                                      }}
                                    ></div>
                                  </div>
                                  <span className="text-sm font-medium w-8 text-right">
                                    {location.count}
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="h-5 w-5" />
                          Customer Segment Performance
                        </CardTitle>
                        <CardDescription>
                          Revenue by customer type
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(
                            customerAnalytics.segmentPerformance || {},
                          ).map(([segment, data]) => (
                            <div key={segment} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium capitalize">
                                  {segment} Customers
                                </span>
                                <span className="text-sm">
                                  ₹{data.revenue?.toLocaleString()}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{data.count} customers</span>
                                <span>
                                  AOV: ₹{data.avgOrderValue?.toLocaleString()}
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    segment === "vip"
                                      ? "bg-purple-500"
                                      : segment === "returning"
                                        ? "bg-green-500"
                                        : "bg-blue-500"
                                  }`}
                                  style={{
                                    width: `${Math.min(100, (data.revenue / Math.max(...Object.values(customerAnalytics.segmentPerformance || {}).map((s) => s.revenue))) * 100)}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No analytics data available</p>
                </div>
              )}
            </TabsContent>

            {/* Cohort Analysis Tab */}
            <TabsContent value="cohorts" className="space-y-6">
              {cohortLoading ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : cohortData && cohortData.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <RefreshCw className="h-5 w-5" />
                      Customer Cohort Retention Analysis
                    </CardTitle>
                    <CardDescription>
                      Track customer retention rates by joining month
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr>
                            <th className="text-left p-2 border-b">
                              Cohort Month
                            </th>
                            <th className="text-left p-2 border-b">
                              Customers
                            </th>
                            {Array.from({ length: 12 }, (_, i) => (
                              <th key={i} className="text-center p-2 border-b">
                                Month {i}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {cohortData.map((cohort, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="p-2 font-medium">
                                {format(
                                  new Date(cohort.cohortMonth),
                                  "MMM yyyy",
                                )}
                              </td>
                              <td className="p-2">{cohort.initialCustomers}</td>
                              {cohort.retentionData.map(
                                (retention, monthIndex) => (
                                  <td
                                    key={monthIndex}
                                    className="p-2 text-center"
                                  >
                                    <div
                                      className={`px-2 py-1 rounded text-xs ${
                                        retention.retentionRate > 80
                                          ? "bg-green-100 text-green-800"
                                          : retention.retentionRate > 60
                                            ? "bg-yellow-100 text-yellow-800"
                                            : retention.retentionRate > 40
                                              ? "bg-orange-100 text-orange-800"
                                              : "bg-red-100 text-red-800"
                                      }`}
                                    >
                                      {retention.retentionRate.toFixed(1)}%
                                    </div>
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-12">
                  <RefreshCw className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No cohort data available</p>
                </div>
              )}
            </TabsContent>

            {/* Overview Tab - existing customer management */}
            <TabsContent value="overview" className="space-y-6">
              {/* Customer Segments Overview */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-semibold text-gray-900">
                    Customer Segments
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                  {/* All Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "all"
                        ? "border-primary shadow-lg ring-2 ring-primary/20"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => {
                      setSelectedSegment("all");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <Users className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                All Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                Total registered users
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.all || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-200"
                            >
                              100%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* New Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "new"
                        ? "border-blue-500 shadow-lg ring-2 ring-blue-100"
                        : "border-gray-200 hover:border-blue-200"
                    }`}
                    onClick={() => {
                      setSelectedSegment("new");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <UserPlus className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                New Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                Haven't placed orders yet
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.new || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-200"
                            >
                              {segmentData.percentages?.new || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* VIP Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "vip"
                        ? "border-purple-500 shadow-lg ring-2 ring-purple-100"
                        : "border-gray-200 hover:border-purple-200"
                    }`}
                    onClick={() => {
                      setSelectedSegment("vip");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-purple-100 rounded-lg">
                              <Crown className="h-4 w-4 text-purple-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                VIP Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                10+ orders, $5000+ spent
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.vip || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-purple-50 text-purple-700 border-purple-200"
                            >
                              {segmentData.percentages?.vip || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Regular Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "regular"
                        ? "border-green-500 shadow-lg ring-2 ring-green-100"
                        : "border-gray-200 hover:border-green-200"
                    }`}
                    onClick={() => {
                      setSelectedSegment("regular");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-green-100 rounded-lg">
                              <Star className="h-4 w-4 text-green-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Regular Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                5+ orders placed
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.regular || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200"
                            >
                              {segmentData.percentages?.regular || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "recent"
                        ? "border-yellow-500 shadow-lg ring-2 ring-yellow-100"
                        : "border-gray-200 hover:border-yellow-200"
                    }`}
                    onClick={() => {
                      setSelectedSegment("recent");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-yellow-100 rounded-lg">
                              <Clock className="h-4 w-4 text-yellow-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Recent Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                Joined within 30 days
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.recent || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-yellow-50 text-yellow-700 border-yellow-200"
                            >
                              {segmentData.percentages?.recent || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Active Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "active"
                        ? "border-emerald-500 shadow-lg ring-2 ring-emerald-100"
                        : "border-gray-200 hover:border-emerald-200"
                    }`}
                    onClick={() => {
                      setSelectedSegment("active");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-emerald-100 rounded-lg">
                              <TrendingUp className="h-4 w-4 text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Active Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                Regular engagement
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.active || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-emerald-50 text-emerald-700 border-emerald-200"
                            >
                              {segmentData.percentages?.active || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Inactive Customers */}
                  <Card
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 border-2 ${
                      selectedSegment === "inactive"
                        ? "border-gray-500 shadow-lg ring-2 ring-gray-100"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => {
                      setSelectedSegment("inactive");
                      setPage(1);
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 bg-gray-100 rounded-lg">
                              <UserX className="h-4 w-4 text-gray-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Inactive Customers
                              </p>
                              <p className="text-xs text-gray-500">
                                90+ days, low orders
                              </p>
                            </div>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">
                              {segmentData.counts?.inactive || 0}
                            </span>
                            <Badge
                              variant="outline"
                              className="bg-gray-50 text-gray-700 border-gray-200"
                            >
                              {segmentData.percentages?.inactive || 0}%
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Stats Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-200 rounded-lg">
                          <Calendar className="h-4 w-4 text-blue-700" />
                        </div>
                        <div>
                          <p className="text-sm text-blue-700">This Month</p>
                          <p className="text-lg font-semibold text-blue-900">
                            +
                            {customers?.filter(
                              (u) =>
                                u.role === "customer" && joinedThisMonth(u),
                            ).length || 0}{" "}
                            New
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-200 rounded-lg">
                          <DollarSign className="h-4 w-4 text-purple-700" />
                        </div>
                        <div>
                          <p className="text-sm text-purple-700">High Value</p>
                          <p className="text-lg font-semibold text-purple-900">
                            {segmentData.counts?.vip || 0} VIP Customers
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-200 rounded-lg">
                          <ShoppingCart className="h-4 w-4 text-green-700" />
                        </div>
                        <div>
                          <p className="text-sm text-green-700">
                            Active Buyers
                          </p>
                          <p className="text-lg font-semibold text-green-900">
                            {(segmentData.counts?.regular || 0) +
                              (segmentData.counts?.vip || 0)}{" "}
                            Customers
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-200 rounded-lg">
                          <TrendingUp className="h-4 w-4 text-yellow-700" />
                        </div>
                        <div>
                          <p className="text-sm text-yellow-700">Engagement</p>
                          <p className="text-lg font-semibold text-yellow-900">
                            {Math.round(
                              (((segmentData.counts?.active || 0) +
                                (segmentData.counts?.regular || 0) +
                                (segmentData.counts?.vip || 0)) /
                                (segmentData.totalCustomers || 1)) *
                                100,
                            )}
                            % Active
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Search and Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-4">
                    {/* First row - Search, Segment, and Advanced Filters Toggle */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search customers..."
                          className="pl-8"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                          }}
                        />
                      </div>
                      <Select
                        value={selectedSegment}
                        onValueChange={(value) => {
                          setSelectedSegment(value);
                          setPage(1);
                        }}
                      >
                        <SelectTrigger className="w-full sm:w-[200px]">
                          <Filter className="h-4 w-4 mr-2" />
                          <SelectValue placeholder="Filter by segment" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">
                            All Customers ({segmentData.counts?.all || 0})
                          </SelectItem>
                          <SelectItem value="new">
                            New ({segmentData.counts?.new || 0})
                          </SelectItem>
                          <SelectItem value="vip">
                            VIP ({segmentData.counts?.vip || 0})
                          </SelectItem>
                          <SelectItem value="regular">
                            Regular ({segmentData.counts?.regular || 0})
                          </SelectItem>
                          <SelectItem value="recent">
                            Recent ({segmentData.counts?.recent || 0})
                          </SelectItem>
                          <SelectItem value="active">
                            Active ({segmentData.counts?.active || 0})
                          </SelectItem>
                          <SelectItem value="inactive">
                            Inactive ({segmentData.counts?.inactive || 0})
                          </SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Advanced Filters Toggle */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          onClick={() =>
                            setShowAdvancedFilters(!showAdvancedFilters)
                          }
                          className="flex items-center gap-2"
                        >
                          <Filter className="h-4 w-4" />
                          Advanced Filters
                          {getActiveFiltersCount() > 0 && (
                            <Badge variant="secondary" className="ml-1">
                              {getActiveFiltersCount()}
                            </Badge>
                          )}
                        </Button>

                        {getActiveFiltersCount() > 0 && (
                          <Button
                            variant="ghost"
                            onClick={clearAllFilters}
                            className="flex items-center gap-2"
                          >
                            <X className="h-4 w-4" />
                            Clear All
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Advanced Filters Panel - Only show when toggled */}
                    {showAdvancedFilters && (
                      <div className="space-y-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-medium text-gray-900">
                            Advanced Filters
                          </h3>
                          <p className="text-sm text-gray-500">
                            Fine-tune your customer search with multiple
                            criteria
                          </p>
                        </div>

                        {/* Date Range Filters */}
                        <div className="space-y-4">
                          <h4 className="text-md font-medium text-gray-800">
                            Date Range Filters
                          </h4>
                          <div className="flex flex-col lg:flex-row gap-4">
                            {/* Registration Date Range */}
                            <div className="flex-1">
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Registration Date Range
                              </label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full justify-start text-left font-normal",
                                      !registrationDateRange.from &&
                                        !registrationDateRange.to &&
                                        "text-muted-foreground",
                                    )}
                                  >
                                    <Calendar className="mr-2 h-4 w-4" />
                                    {registrationDateRange.from ? (
                                      registrationDateRange.to ? (
                                        <>
                                          {format(
                                            registrationDateRange.from,
                                            "LLL dd, y",
                                          )}{" "}
                                          -{" "}
                                          {format(
                                            registrationDateRange.to,
                                            "LLL dd, y",
                                          )}
                                        </>
                                      ) : (
                                        format(
                                          registrationDateRange.from,
                                          "LLL dd, y",
                                        )
                                      )
                                    ) : (
                                      "Pick registration date range"
                                    )}
                                    {(registrationDateRange.from ||
                                      registrationDateRange.to) && (
                                      <X
                                        className="ml-auto h-4 w-4 hover:text-red-500"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setRegistrationDateRange({});
                                          setPage(1);
                                        }}
                                      />
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-auto p-0"
                                  align="start"
                                >
                                  <CalendarComponent
                                    mode="range"
                                    selected={registrationDateRange}
                                    onSelect={(range) => {
                                      setRegistrationDateRange(range || {});
                                      setPage(1);
                                    }}
                                    numberOfMonths={2}
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>

                            {/* Last Activity Date Range */}
                            <div className="flex-1">
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Last Activity Date Range
                              </label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full justify-start text-left font-normal",
                                      !lastActivityDateRange.from &&
                                        !lastActivityDateRange.to &&
                                        "text-muted-foreground",
                                    )}
                                  >
                                    <Clock className="mr-2 h-4 w-4" />
                                    {lastActivityDateRange.from ? (
                                      lastActivityDateRange.to ? (
                                        <>
                                          {format(
                                            lastActivityDateRange.from,
                                            "LLL dd, y",
                                          )}{" "}
                                          -{" "}
                                          {format(
                                            lastActivityDateRange.to,
                                            "LLL dd, y",
                                          )}
                                        </>
                                      ) : (
                                        format(
                                          lastActivityDateRange.from,
                                          "LLL dd, y",
                                        )
                                      )
                                    ) : (
                                      "Pick last activity date range"
                                    )}
                                    {(lastActivityDateRange.from ||
                                      lastActivityDateRange.to) && (
                                      <X
                                        className="ml-auto h-4 w-4 hover:text-red-500"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setLastActivityDateRange({});
                                          setPage(1);
                                        }}
                                      />
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-auto p-0"
                                  align="start"
                                >
                                  <CalendarComponent
                                    mode="range"
                                    selected={lastActivityDateRange}
                                    onSelect={(range) => {
                                      setLastActivityDateRange(range || {});
                                      setPage(1);
                                    }}
                                    numberOfMonths={2}
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>

                            {/* Last Purchase Date Range */}
                            <div className="flex-1">
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Last Purchase Date Range
                              </label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full justify-start text-left font-normal",
                                      !lastPurchaseDateRange.from &&
                                        !lastPurchaseDateRange.to &&
                                        "text-muted-foreground",
                                    )}
                                  >
                                    <Clock className="mr-2 h-4 w-4" />
                                    {lastPurchaseDateRange.from ? (
                                      lastPurchaseDateRange.to ? (
                                        <>
                                          {format(
                                            lastPurchaseDateRange.from,
                                            "LLL dd, y",
                                          )}{" "}
                                          -{" "}
                                          {format(
                                            lastPurchaseDateRange.to,
                                            "LLL dd, y",
                                          )}
                                        </>
                                      ) : (
                                        format(
                                          lastPurchaseDateRange.from,
                                          "LLL dd, y",
                                        )
                                      )
                                    ) : (
                                      "Pick last purchase date range"
                                    )}
                                    {(lastPurchaseDateRange.from ||
                                      lastPurchaseDateRange.to) && (
                                      <X
                                        className="ml-auto h-4 w-4 hover:text-red-500"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setLastPurchaseDateRange({});
                                          setPage(1);
                                        }}
                                      />
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                  className="w-auto p-0"
                                  align="start"
                                >
                                  <CalendarComponent
                                    mode="range"
                                    selected={lastPurchaseDateRange}
                                    onSelect={(range) => {
                                      setLastPurchaseDateRange(range || {});
                                      setPage(1);
                                    }}
                                    numberOfMonths={2}
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                          </div>
                        </div>

                        {/* Location Filters */}
                        <div className="space-y-4">
                          <h4 className="text-md font-medium text-gray-800">
                            Location Filters
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* City Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                City
                              </label>
                              <Select
                                value={cityFilter}
                                onValueChange={(value) => {
                                  setCityFilter(value === "all" ? "" : value);
                                  setPage(1);
                                }}
                              >
                                <SelectTrigger>
                                  <MapPin className="h-4 w-4 mr-2" />
                                  <SelectValue placeholder="Select city" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">
                                    All Cities
                                  </SelectItem>
                                  {Array.from(
                                    new Set(
                                      customers
                                        ?.filter(
                                          (u) =>
                                            u.role === "customer" && u.city,
                                        )
                                        ?.map((u) => u.city)
                                        ?.filter(Boolean)
                                        ?.sort(),
                                    ),
                                  ).map((city) => (
                                    <SelectItem key={city} value={city}>
                                      {city}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* State Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                State
                              </label>
                              <Select
                                value={stateFilter}
                                onValueChange={(value) => {
                                  setStateFilter(value === "all" ? "" : value);
                                  setPage(1);
                                }}
                              >
                                <SelectTrigger>
                                  <MapPin className="h-4 w-4 mr-2" />
                                  <SelectValue placeholder="Select state" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">
                                    All States
                                  </SelectItem>
                                  {Array.from(
                                    new Set(
                                      customers
                                        ?.filter(
                                          (u) =>
                                            u.role === "customer" && u.state,
                                        )
                                        ?.map((u) => u.state)
                                        ?.filter(Boolean)
                                        ?.sort(),
                                    ),
                                  ).map((state) => (
                                    <SelectItem key={state} value={state}>
                                      {state}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>

                        {/* Purchase Behavior Filters */}
                        <div className="space-y-4">
                          <h4 className="text-md font-medium text-gray-800">
                            Purchase Behavior Filters
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Order Count Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Order Count
                              </label>
                              <Select
                                value={orderCountFilter}
                                onValueChange={setOrderCountFilter}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Filter by order count" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">
                                    All Orders
                                  </SelectItem>
                                  <SelectItem value="0">
                                    No Orders (0)
                                  </SelectItem>
                                  <SelectItem value="1-5">Low (1-5)</SelectItem>
                                  <SelectItem value="6-10">
                                    Medium (6-10)
                                  </SelectItem>
                                  <SelectItem value="11-20">
                                    High (11-20)
                                  </SelectItem>
                                  <SelectItem value="20+">
                                    Very High (20+)
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Total Spent Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Total Spent (₹)
                              </label>
                              <Select
                                value={totalSpentFilter}
                                onValueChange={setTotalSpentFilter}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Filter by total spent" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">
                                    All Ranges
                                  </SelectItem>
                                  <SelectItem value="0">
                                    No Purchases (₹0)
                                  </SelectItem>
                                  <SelectItem value="1-1000">
                                    ₹1 - ₹1,000
                                  </SelectItem>
                                  <SelectItem value="1001-5000">
                                    ₹1,001 - ₹5,000
                                  </SelectItem>
                                  <SelectItem value="5001-10000">
                                    ₹5,001 - ₹10,000
                                  </SelectItem>
                                  <SelectItem value="10000+">
                                    ₹10,000+
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Average Order Value Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Avg Order Value (₹)
                              </label>
                              <Select
                                value={avgOrderValueFilter}
                                onValueChange={setAvgOrderValueFilter}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Filter by AOV" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All AOV</SelectItem>
                                  <SelectItem value="0-500">
                                    ₹0 - ₹500
                                  </SelectItem>
                                  <SelectItem value="501-1000">
                                    ₹501 - ₹1,000
                                  </SelectItem>
                                  <SelectItem value="1001-2000">
                                    ₹1,001 - ₹2,000
                                  </SelectItem>
                                  <SelectItem value="2000+">₹2,000+</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Purchase Frequency Filter */}
                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Purchase Frequency
                              </label>
                              <Select
                                value={frequencyFilter}
                                onValueChange={setFrequencyFilter}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Filter by frequency" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">
                                    All Frequencies
                                  </SelectItem>
                                  <SelectItem value="low">
                                    Low ({"<"}0.5/month)
                                  </SelectItem>
                                  <SelectItem value="medium">
                                    Medium (0.5-2/month)
                                  </SelectItem>
                                  <SelectItem value="high">
                                    High (2+/month)
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Customer List */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {getSegmentIcon(selectedSegment)}
                        {getSegmentLabel(selectedSegment)}
                      </CardTitle>
                      <CardDescription>
                        Showing {paginatedCustomers.length} of{" "}
                        {filteredAndSortedCustomers.length} customers
                        {selectedSegment !== "all" &&
                          ` • ${getSegmentDescription(selectedSegment)}`}
                      </CardDescription>
                    </div>
                    {selectedSegment !== "all" && (
                      <Badge className={getSegmentColor(selectedSegment)}>
                        {segmentData.percentages?.[selectedSegment] || 0}% of
                        total customers
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : paginatedCustomers.length === 0 ? (
                    <div className="text-center py-12">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500 mb-2">
                        {searchQuery
                          ? "No customers match your search criteria."
                          : `No ${getSegmentLabel(selectedSegment).toLowerCase()} found.`}
                      </p>
                      {searchQuery && (
                        <Button
                          variant="link"
                          onClick={() => setSearchQuery("")}
                        >
                          Clear search
                        </Button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => handleSort("name")}
                              >
                                <div className="flex items-center">
                                  Customer
                                  {renderSortIcon("name")}
                                </div>
                              </TableHead>
                              <TableHead
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => handleSort("email")}
                              >
                                <div className="flex items-center">
                                  Contact
                                  {renderSortIcon("email")}
                                </div>
                              </TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Orders & Spending</TableHead>
                              <TableHead
                                className="cursor-pointer hover:bg-gray-50"
                                onClick={() => handleSort("createdAt")}
                              >
                                <div className="flex items-center">
                                  Joined
                                  {renderSortIcon("createdAt")}
                                </div>
                              </TableHead>
                              <TableHead>Last Activity</TableHead>
                              <TableHead>Segment</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedCustomers.map((user) => {
                              const segment = getCustomerSegment(user);
                              const stats = getCustomerStats(user);
                              return (
                                <TableRow
                                  key={user.id}
                                  className="hover:bg-gray-50"
                                >
                                  <TableCell>
                                    <div className="flex items-center gap-3">
                                      <Avatar>
                                        <AvatarFallback className="bg-primary text-white text-sm">
                                          {getInitials(
                                            user.firstName,
                                            user.lastName,
                                          )}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="font-medium text-gray-900">
                                          {user.firstName} {user.lastName}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                          @{user.username}
                                        </div>
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="space-y-1">
                                      <div className="flex items-center text-sm">
                                        <Mail className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                        <span className="text-gray-900">
                                          {user.email}
                                        </span>
                                      </div>
                                      {user.phone && (
                                        <div className="flex items-center text-sm">
                                          <Phone className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                          <span className="text-gray-600">
                                            {user.phone}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {user.city && user.state ? (
                                      <div className="flex items-center text-sm">
                                        <MapPin className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                                        <span className="text-gray-600">
                                          {user.city}, {user.state}
                                        </span>
                                      </div>
                                    ) : (
                                      <span className="text-gray-500 text-sm">
                                        Not provided
                                      </span>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <div className="space-y-1">
                                      <div className="text-sm font-medium text-gray-900">
                                        {stats.orderCount} orders
                                      </div>
                                      <div className="text-sm text-gray-600">
                                        ₹{stats.totalSpent.toLocaleString()}{" "}
                                        spent
                                      </div>
                                      <div className="text-xs text-gray-500">
                                        AOV: ₹
                                        {Math.round(
                                          stats.avgOrderValue || 0,
                                        ).toLocaleString()}
                                      </div>
                                      {stats.frequency > 0 && (
                                        <div className="text-xs text-gray-500">
                                          {stats.frequency.toFixed(1)}{" "}
                                          orders/month
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="text-sm text-gray-600">
                                      {formatDate(user.createdAt)}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="space-y-1">
                                      <div className="text-sm text-gray-600">
                                        {formatDate(
                                          user.updatedAt || user.createdAt,
                                        )}
                                      </div>
                                      {stats.lastPurchaseDate && (
                                        <div className="text-xs text-gray-500">
                                          Last purchase:{" "}
                                          {formatDate(
                                            stats.lastPurchaseDate.toISOString(),
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      className={`${getSegmentColor(segment)} text-xs font-medium`}
                                    >
                                      <span className="flex items-center gap-1">
                                        {getSegmentIcon(segment)}
                                        {getSegmentLabel(segment)}
                                      </span>
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleViewProfile(user)}
                                        className="h-8 w-8 hover:bg-blue-50 text-blue-600"
                                        title="View Profile"
                                      >
                                        <Eye className="h-4 w-4" />
                                      </Button>
                                      {/* <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEditCustomer(user)}
                                    className="h-8 w-8 hover:bg-yellow-50 text-yellow-600"
                                    title="Edit Customer"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button> */}
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleViewOrders(user)}
                                        className="h-8 w-8 hover:bg-green-50 text-green-600"
                                        title="View Orders"
                                      >
                                        <ShoppingCart className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() =>
                                          handleDeleteCustomer(user)
                                        }
                                        className="h-8 w-8 hover:bg-red-50 text-red-600"
                                        title="Delete Customer"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Enhanced Pagination */}
                      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t">
                        {/* Rows per page */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Rows per page:
                          </span>
                          <Select
                            value={pageSize.toString()}
                            onValueChange={(value) => {
                              setPageSize(parseInt(value));
                              setPage(1); // Reset to first page when changing page size
                            }}
                          >
                            <SelectTrigger className="w-[70px] h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="5">5</SelectItem>
                              <SelectItem value="10">10</SelectItem>
                              <SelectItem value="20">20</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                              <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Page info and navigation */}
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-muted-foreground">
                            Showing{" "}
                            <span className="font-medium text-foreground">
                              {Math.min(
                                (page - 1) * pageSize + 1,
                                filteredAndSortedCustomers.length,
                              )}
                            </span>{" "}
                            to{" "}
                            <span className="font-medium text-foreground">
                              {Math.min(
                                page * pageSize,
                                filteredAndSortedCustomers.length,
                              )}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-foreground">
                              {filteredAndSortedCustomers.length}
                            </span>{" "}
                            {selectedSegment === "all"
                              ? "customers"
                              : getSegmentLabel(selectedSegment).toLowerCase()}
                          </span>

                          {/* Navigation buttons */}
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPage(1)}
                              disabled={page === 1}
                              className="hidden sm:flex"
                            >
                              First
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPage(Math.max(1, page - 1))}
                              disabled={page === 1}
                            >
                              <ChevronLeft className="h-4 w-4" />
                              <span className="hidden sm:inline ml-1">
                                Previous
                              </span>
                            </Button>

                            {/* Page numbers */}
                            <div className="flex items-center gap-1">
                              {(() => {
                                const maxVisiblePages = 5;
                                const startPage = Math.max(
                                  1,
                                  page - Math.floor(maxVisiblePages / 2),
                                );
                                const endPage = Math.min(
                                  totalPages,
                                  startPage + maxVisiblePages - 1,
                                );
                                const adjustedStartPage = Math.max(
                                  1,
                                  endPage - maxVisiblePages + 1,
                                );

                                return Array.from(
                                  { length: endPage - adjustedStartPage + 1 },
                                  (_, i) => adjustedStartPage + i,
                                ).map((pageNum) => (
                                  <Button
                                    key={pageNum}
                                    variant={
                                      pageNum === page ? "default" : "outline"
                                    }
                                    size="sm"
                                    onClick={() => setPage(pageNum)}
                                    className="w-8 h-8 p-0"
                                  >
                                    {pageNum}
                                  </Button>
                                ));
                              })()}
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setPage(Math.min(totalPages, page + 1))
                              }
                              disabled={page === totalPages}
                            >
                              <span className="hidden sm:inline mr-1">
                                Next
                              </span>
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPage(totalPages)}
                              disabled={page === totalPages}
                              className="hidden sm:flex"
                            >
                              Last
                            </Button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Create Customer Modal */}
          <Dialog
            open={showCreateCustomer}
            onOpenChange={setShowCreateCustomer}
          >
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Create New Customer
                </DialogTitle>
                <DialogDescription>
                  Add a new customer to your system. All fields marked with *
                  are required.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleCreateCustomer} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Username */}
                  <div className="space-y-2">
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      type="text"
                      value={newCustomerData.username}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          username: e.target.value,
                        })
                      }
                      placeholder="Enter username"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newCustomerData.email}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          email: e.target.value,
                        })
                      }
                      placeholder="Enter email address"
                      required
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={newCustomerData.password}
                        onChange={(e) =>
                          setNewCustomerData({
                            ...newCustomerData,
                            password: e.target.value,
                          })
                        }
                        placeholder="Enter password"
                        required
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={newCustomerData.phone}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                    />
                  </div>

                  {/* First Name */}
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      value={newCustomerData.firstName}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          firstName: e.target.value,
                        })
                      }
                      placeholder="Enter first name"
                    />
                  </div>

                  {/* Last Name */}
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      type="text"
                      value={newCustomerData.lastName}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          lastName: e.target.value,
                        })
                      }
                      placeholder="Enter last name"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      type="text"
                      value={newCustomerData.address}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      type="text"
                      value={newCustomerData.city}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          city: e.target.value,
                        })
                      }
                      placeholder="Enter city"
                    />
                  </div>

                  {/* State */}
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      type="text"
                      value={newCustomerData.state}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          state: e.target.value,
                        })
                      }
                      placeholder="Enter state"
                    />
                  </div>

                  {/* Zip Code */}
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">Zip Code</Label>
                    <Input
                      id="zipCode"
                      type="text"
                      value={newCustomerData.zipCode}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          zipCode: e.target.value,
                        })
                      }
                      placeholder="Enter zip code"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      type="text"
                      value={newCustomerData.country}
                      onChange={(e) =>
                        setNewCustomerData({
                          ...newCustomerData,
                          country: e.target.value,
                        })
                      }
                      placeholder="Enter country"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateCustomer(false)}
                    disabled={createCustomerMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createCustomerMutation.isPending}
                  >
                    {createCustomerMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create Customer
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Customer Modal */}
          <Dialog open={showEditCustomer} onOpenChange={setShowEditCustomer}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Edit className="h-5 w-5" />
                  Edit Customer
                </DialogTitle>
                <DialogDescription>
                  Update customer information. All fields marked with * are
                  required.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleEditCustomerSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Username */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-username">Username *</Label>
                    <Input
                      id="edit-username"
                      type="text"
                      value={editCustomerData.username}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          username: e.target.value,
                        })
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
                      value={editCustomerData.email}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          email: e.target.value,
                        })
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
                      value={editCustomerData.firstName}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          firstName: e.target.value,
                        })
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
                      value={editCustomerData.lastName}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          lastName: e.target.value,
                        })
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
                      value={editCustomerData.phone}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Enter phone number"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-address">Address</Label>
                    <Input
                      id="edit-address"
                      type="text"
                      value={editCustomerData.address}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          address: e.target.value,
                        })
                      }
                      placeholder="Enter address"
                    />
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-city">City</Label>
                    <Input
                      id="edit-city"
                      type="text"
                      value={editCustomerData.city}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          city: e.target.value,
                        })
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
                      value={editCustomerData.state}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          state: e.target.value,
                        })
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
                      value={editCustomerData.zipCode}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          zipCode: e.target.value,
                        })
                      }
                      placeholder="Enter zip code"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-country">Country</Label>
                    <Input
                      id="edit-country"
                      type="text"
                      value={editCustomerData.country}
                      onChange={(e) =>
                        setEditCustomerData({
                          ...editCustomerData,
                          country: e.target.value,
                        })
                      }
                      placeholder="Enter country"
                    />
                  </div>
                </div>

                {/* Customer Information Display */}
                {editingCustomer && (
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <h4 className="font-medium text-gray-900">
                      Customer Information
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-600">
                          Customer ID:
                        </span>
                        <span className="ml-2 text-gray-900">
                          #{editingCustomer.id}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">
                          Joined:
                        </span>
                        <span className="ml-2 text-gray-900">
                          {formatDate(editingCustomer.createdAt)}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">
                          Last Updated:
                        </span>
                        <span className="ml-2 text-gray-900">
                          {formatDate(
                            editingCustomer.updatedAt ||
                              editingCustomer.createdAt,
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-600">Role:</span>
                        <span className="ml-2 text-gray-900 capitalize">
                          {editingCustomer.role}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowEditCustomer(false)}
                    disabled={editCustomerMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={editCustomerMutation.isPending}
                  >
                    {editCustomerMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Update Customer
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Delete Customer Confirmation Dialog */}
          <AlertDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  customer "{customerToDelete?.username}" and all associated
                  data including orders and account information.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => {
                    setShowDeleteDialog(false);
                    setCustomerToDelete(null);
                  }}
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDeleteCustomer}
                  disabled={deleteCustomerMutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {deleteCustomerMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Delete Customer"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomersPage;
