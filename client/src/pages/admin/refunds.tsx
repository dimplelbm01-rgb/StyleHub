import React, { useState } from 'react';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Check, Clock, DollarSign, Filter, Search, ShoppingBag, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { Input } from '@/components/ui/input';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// Sample refund data
const refunds = [
  {
    id: 'REF-001',
    orderId: 'ORD-12345',
    date: '2023-08-15',
    customer: 'John Doe',
    amount: 89.99,
    reason: 'Wrong Size',
    status: 'Approved',
    notes: 'Customer received wrong size, approved full refund',
  },
  {
    id: 'REF-002',
    orderId: 'ORD-12350',
    date: '2023-08-14',
    customer: 'Sarah Smith',
    amount: 129.50,
    reason: 'Damaged Item',
    status: 'Approved',
    notes: 'Product arrived damaged, full refund issued',
  },
  {
    id: 'REF-003',
    orderId: 'ORD-12356',
    date: '2023-08-13',
    customer: 'Michael Johnson',
    amount: 45.75,
    reason: 'Changed Mind',
    status: 'Rejected',
    notes: 'Product was used, return window expired',
  },
  {
    id: 'REF-004',
    orderId: 'ORD-12360',
    date: '2023-08-12',
    customer: 'Emily Williams',
    amount: 210.00,
    reason: 'Item Not as Described',
    status: 'Pending',
    notes: 'Awaiting receipt of returned item',
  },
  {
    id: 'REF-005',
    orderId: 'ORD-12365',
    date: '2023-08-11',
    customer: 'Robert Brown',
    amount: 65.25,
    reason: 'Ordered Wrong Item',
    status: 'Processing',
    notes: 'Item received back, verifying condition',
  },
  {
    id: 'REF-006',
    orderId: 'ORD-12370',
    date: '2023-08-10',
    customer: 'Jessica Davis',
    amount: 149.99,
    reason: 'Defective Item',
    status: 'Approved',
    notes: 'Item verified defective, full refund issued',
  },
  {
    id: 'REF-007',
    orderId: 'ORD-12375',
    date: '2023-08-09',
    customer: 'David Miller',
    amount: 35.50,
    reason: 'Duplicate Order',
    status: 'Approved',
    notes: 'Customer accidentally ordered twice',
  },
];

// Sample refund stats data
const refundReasonData = [
  { name: 'Wrong Size', value: 32 },
  { name: 'Damaged Item', value: 24 },
  { name: 'Changed Mind', value: 18 },
  { name: 'Not as Described', value: 15 },
  { name: 'Ordered Wrong Item', value: 8 },
  { name: 'Defective Item', value: 12 },
  { name: 'Duplicate Order', value: 6 },
];

const refundStatusData = [
  { name: 'Approved', value: 65 },
  { name: 'Pending', value: 15 },
  { name: 'Processing', value: 12 },
  { name: 'Rejected', value: 8 },
];

const monthlyRefundsData = [
  { month: 'Jan', amount: 3250 },
  { month: 'Feb', amount: 2950 },
  { month: 'Mar', amount: 4200 },
  { month: 'Apr', amount: 3800 },
  { month: 'May', amount: 3100 },
  { month: 'Jun', amount: 3600 },
  { month: 'Jul', amount: 4100 },
  { month: 'Aug', amount: 3400 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d', '#ffc658'];

const Refunds: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  // Calculate total refund amount
  const totalRefundAmount = refunds.reduce((sum, refund) => sum + refund.amount, 0);
  
  // Calculate refund statistics
  const approvedRefunds = refunds.filter(refund => refund.status === 'Approved');
  const pendingRefunds = refunds.filter(refund => refund.status === 'Pending' || refund.status === 'Processing');
  const rejectedRefunds = refunds.filter(refund => refund.status === 'Rejected');
  
  // Calculate approved refund amount
  const approvedRefundAmount = approvedRefunds.reduce((sum, refund) => sum + refund.amount, 0);

  // Filter refunds based on search query
  const filteredRefunds = refunds.filter(
    refund => 
      refund.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      refund.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      refund.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      refund.reason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Refund Management</h1>
          <p className="text-muted-foreground">
            Monitor and manage customer refund requests.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-1">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="requests">Refund Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Refund Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Refunds</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalRefundAmount)}</div>
                <div className="text-xs text-muted-foreground mt-1">From {refunds.length} requests</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Refunds</CardTitle>
                <ThumbsUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(approvedRefundAmount)}</div>
                <div className="text-xs text-muted-foreground mt-1">{approvedRefunds.length} approved requests</div>
                <div className="flex items-center gap-1 text-green-600 text-xs mt-2">
                  <Check className="h-3 w-3" /> {((approvedRefunds.length / refunds.length) * 100).toFixed(1)}% approval rate
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Refunds</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pendingRefunds.length}</div>
                <div className="text-xs text-muted-foreground mt-1">Awaiting processing</div>
                <div className="flex items-center gap-1 text-amber-600 text-xs mt-2">
                  <AlertCircle className="h-3 w-3" /> Requires attention
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rejected Refunds</CardTitle>
                <ThumbsDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{rejectedRefunds.length}</div>
                <div className="text-xs text-muted-foreground mt-1">Denied requests</div>
                <div className="flex items-center gap-1 text-red-600 text-xs mt-2">
                  <X className="h-3 w-3" /> {((rejectedRefunds.length / refunds.length) * 100).toFixed(1)}% rejection rate
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Refund Reasons</CardTitle>
                <CardDescription>Distribution of refund request reasons</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={refundReasonData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {refundReasonData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Refund Amounts</CardTitle>
                <CardDescription>Refund amounts by month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyRefundsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Bar dataKey="amount" fill="#8884d8" name="Refund Amount" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Refund Requests</CardTitle>
                  <CardDescription>Manage customer refund requests</CardDescription>
                </div>
                <div className="w-full sm:w-72">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search refunds..."
                      className="pl-8"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Refund ID</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRefunds.map((refund) => (
                    <TableRow key={refund.id}>
                      <TableCell className="font-medium">{refund.id}</TableCell>
                      <TableCell>{refund.orderId}</TableCell>
                      <TableCell>{refund.date}</TableCell>
                      <TableCell>{refund.customer}</TableCell>
                      <TableCell>{refund.reason}</TableCell>
                      <TableCell className="text-right">{formatCurrency(refund.amount)}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            refund.status === 'Approved' ? 'default' : 
                            refund.status === 'Rejected' ? 'destructive' : 
                            'outline'
                          }
                        >
                          {refund.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8" 
                            title="View Details"
                          >
                            <ShoppingBag className="h-4 w-4" />
                          </Button>
                          {refund.status === 'Pending' || refund.status === 'Processing' ? (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-green-600 hover:text-green-700" 
                                title="Approve"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:text-red-700" 
                                title="Reject"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredRefunds.length === 0 && (
                <div className="py-8 text-center">
                  <p>No refund requests found matching your search.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Refunds;
