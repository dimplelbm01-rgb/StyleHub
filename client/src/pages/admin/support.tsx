import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, CheckCircle, ChevronRight, Filter, MessageCircle, Search, Send, XCircle } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

// Sample support ticket data
const tickets = [
  {
    id: 'TKT-001',
    subject: 'Order not received',
    customer: 'John Doe',
    customerEmail: 'john.doe@example.com',
    date: '2023-08-15',
    status: 'Open',
    priority: 'High',
    category: 'Shipping',
    lastUpdated: '2023-08-15',
    messages: [
      {
        id: 1,
        sender: 'customer',
        name: 'John Doe',
        content: "I ordered a t-shirt 5 days ago and it hasn't arrived yet. The tracking shows no movement for the past 3 days. Could you please check on this for me?",
        time: '2023-08-15 09:45 AM',
      },
      {
        id: 2,
        sender: 'agent',
        name: 'Sarah Johnson',
        content: "Hello John, I'm sorry to hear about the delay with your order. I'll check with our shipping department and get back to you as soon as possible.",
        time: '2023-08-15 10:30 AM',
      },
    ],
  },
  {
    id: 'TKT-002',
    subject: 'Wrong item received',
    customer: 'Emily Wilson',
    customerEmail: 'emily.wilson@example.com',
    date: '2023-08-14',
    status: 'In Progress',
    priority: 'Medium',
    category: 'Order Issues',
    lastUpdated: '2023-08-15',
    messages: [
      {
        id: 1,
        sender: 'customer',
        name: 'Emily Wilson',
        content: "I ordered a blue dress but received a green one instead. I'd like to return this and get the correct item.",
        time: '2023-08-14 02:15 PM',
      },
      {
        id: 2,
        sender: 'agent',
        name: 'Michael Brown',
        content: "Hi Emily, I apologize for the mix-up. I'll arrange for a return label to be sent to you right away, and we'll ship the correct dress as soon as we receive the return.",
        time: '2023-08-14 03:00 PM',
      },
      {
        id: 3,
        sender: 'customer',
        name: 'Emily Wilson',
        content: "Thank you, Michael. When can I expect to receive the return label?",
        time: '2023-08-14 03:45 PM',
      },
      {
        id: 4,
        sender: 'agent',
        name: 'Michael Brown',
        content: "You should receive the return label via email within the next 24 hours. Please let me know if you don't receive it by tomorrow.",
        time: '2023-08-15 09:30 AM',
      },
    ],
  },
  {
    id: 'TKT-003',
    subject: 'Refund not processed',
    customer: 'Robert Johnson',
    customerEmail: 'robert.johnson@example.com',
    date: '2023-08-13',
    status: 'Closed',
    priority: 'Low',
    category: 'Refunds',
    lastUpdated: '2023-08-14',
    messages: [
      {
        id: 1,
        sender: 'customer',
        name: 'Robert Johnson',
        content: "I returned an item two weeks ago but haven't received my refund yet. The tracking shows it was delivered to your warehouse 10 days ago.",
        time: '2023-08-13 11:20 AM',
      },
      {
        id: 2,
        sender: 'agent',
        name: 'Jessica Davis',
        content: "Hello Robert, thank you for reaching out. I'll check on the status of your return and refund right away.",
        time: '2023-08-13 12:15 PM',
      },
      {
        id: 3,
        sender: 'agent',
        name: 'Jessica Davis',
        content: "I've confirmed that your return was received and processed. The refund has been issued to your original payment method. It should appear in your account within 3-5 business days.",
        time: '2023-08-13 02:45 PM',
      },
      {
        id: 4,
        sender: 'customer',
        name: 'Robert Johnson',
        content: "Thank you for checking. I'll keep an eye on my account.",
        time: '2023-08-13 03:30 PM',
      },
      {
        id: 5,
        sender: 'customer',
        name: 'Robert Johnson',
        content: "The refund has appeared in my account. Thank you for your help!",
        time: '2023-08-14 10:15 AM',
      },
      {
        id: 6,
        sender: 'agent',
        name: 'Jessica Davis',
        content: "You're welcome, Robert. I'm glad to hear the refund has been processed. Is there anything else I can help you with?",
        time: '2023-08-14 11:00 AM',
      },
      {
        id: 7,
        sender: 'customer',
        name: 'Robert Johnson',
        content: "No, that's all. Thank you!",
        time: '2023-08-14 11:30 AM',
      },
    ],
  },
  {
    id: 'TKT-004',
    subject: 'Question about product dimensions',
    customer: 'Sarah Smith',
    customerEmail: 'sarah.smith@example.com',
    date: '2023-08-12',
    status: 'Open',
    priority: 'Low',
    category: 'Product Inquiry',
    lastUpdated: '2023-08-12',
    messages: [
      {
        id: 1,
        sender: 'customer',
        name: 'Sarah Smith',
        content: "I'm interested in purchasing the wooden coffee table, but I can't find the exact dimensions on your website. Could you please provide the length, width, and height?",
        time: '2023-08-12 04:30 PM',
      },
    ],
  },
  {
    id: 'TKT-005',
    subject: 'Website error during checkout',
    customer: 'Michael Brown',
    customerEmail: 'michael.brown@example.com',
    date: '2023-08-11',
    status: 'In Progress',
    priority: 'High',
    category: 'Website Issues',
    lastUpdated: '2023-08-13',
    messages: [
      {
        id: 1,
        sender: 'customer',
        name: 'Michael Brown',
        content: "I tried to complete my purchase but got an error message at the payment step. I've tried multiple times with different cards but keep getting the same error.",
        time: '2023-08-11 07:15 PM',
      },
      {
        id: 2,
        sender: 'agent',
        name: 'David Miller',
        content: "Hello Michael, I'm sorry you're having trouble with the checkout process. Could you please provide the error message you're seeing and which payment method you're trying to use?",
        time: '2023-08-12 09:45 AM',
      },
      {
        id: 3,
        sender: 'customer',
        name: 'Michael Brown',
        content: "The error says 'Payment processing failed. Please try again later.' I've tried with both Visa and Mastercard.",
        time: '2023-08-12 10:30 AM',
      },
      {
        id: 4,
        sender: 'agent',
        name: 'David Miller',
        content: "Thank you for providing that information. I'll check with our technical team to see if there are any known issues with our payment processor. In the meantime, would you be willing to try a different payment method like PayPal?",
        time: '2023-08-12 11:15 AM',
      },
      {
        id: 5,
        sender: 'customer',
        name: 'Michael Brown',
        content: "I don't have a PayPal account. Please let me know when the card payment issue is resolved.",
        time: '2023-08-12 12:00 PM',
      },
      {
        id: 6,
        sender: 'agent',
        name: 'David Miller',
        content: "I've spoken with our technical team, and they're actively working on this issue. They've identified a problem with our payment processor and are working to resolve it as quickly as possible. I'll keep you updated on their progress.",
        time: '2023-08-13 10:45 AM',
      },
    ],
  },
];

// Sample stats data
const ticketStatusData = [
  { name: 'Open', value: 45 },
  { name: 'In Progress', value: 30 },
  { name: 'Closed', value: 25 },
];

const ticketCategoryData = [
  { name: 'Shipping', value: 35 },
  { name: 'Order Issues', value: 25 },
  { name: 'Refunds', value: 15 },
  { name: 'Product Inquiry', value: 10 },
  { name: 'Website Issues', value: 15 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const Support: React.FC = () => {
  const [activeTab, setActiveTab] = useState('tickets');
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [newReply, setNewReply] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  // Get selected ticket details
  const ticket = tickets.find(t => t.id === selectedTicket);

  // Filter tickets based on search and filters
  const filteredTickets = tickets.filter(ticket => {
    // Search filter
    const matchesSearch = 
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = filterStatus === 'all' || ticket.status.toLowerCase() === filterStatus.toLowerCase();
    
    // Priority filter
    const matchesPriority = filterPriority === 'all' || ticket.priority.toLowerCase() === filterPriority.toLowerCase();
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Handle reply submission
  const handleSubmitReply = () => {
    // In a real app, this would send the reply to the server
    console.log(`Replying to ticket ${selectedTicket}: ${newReply}`);
    setNewReply('');
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return 'outline';
      case 'in progress':
        return 'secondary';
      case 'closed':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Support Module</h1>
          <p className="text-muted-foreground">
            Manage customer support tickets and inquiries.
          </p>
        </div>
        <div>
          <Button 
            variant="outline" 
            onClick={() => {
              setSelectedTicket(null);
              setActiveTab('tickets');
            }}
            className={!selectedTicket ? 'hidden' : ''}
          >
            Back to All Tickets
          </Button>
        </div>
      </div>

      {!selectedTicket ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="tickets">Tickets</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-y-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Support Tickets</CardTitle>
                    <CardDescription>Manage customer support tickets and inquiries</CardDescription>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative w-full sm:w-[200px]">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search tickets..."
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-full sm:w-[130px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in progress">In Progress</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterPriority} onValueChange={setFilterPriority}>
                      <SelectTrigger className="w-full sm:w-[130px]">
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ticket ID</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead className="hidden md:table-cell">Customer</TableHead>
                      <TableHead className="hidden md:table-cell">Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">Priority</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTickets.length > 0 ? (
                      filteredTickets.map((ticket) => (
                        <TableRow key={ticket.id}>
                          <TableCell className="font-medium">{ticket.id}</TableCell>
                          <TableCell>{ticket.subject}</TableCell>
                          <TableCell className="hidden md:table-cell">{ticket.customer}</TableCell>
                          <TableCell className="hidden md:table-cell">{ticket.date}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(ticket.status)}>
                              {ticket.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge variant={getPriorityBadgeVariant(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 w-8 p-0" 
                              onClick={() => setSelectedTicket(ticket.id)}
                            >
                              <span className="sr-only">View ticket</span>
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No tickets found matching your search criteria.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                  <MessageCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{tickets.length}</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{tickets.filter(t => t.status === 'Open').length}</div>
                  <p className="text-xs text-muted-foreground">Requires attention</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                  <MessageCircle className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{tickets.filter(t => t.status === 'In Progress').length}</div>
                  <p className="text-xs text-muted-foreground">Being handled</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Response Time</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.5 hrs</div>
                  <p className="text-xs text-muted-foreground">-30 min from last week</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Tickets by Status</CardTitle>
                  <CardDescription>Distribution of tickets by current status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ticketStatusData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {ticketStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Tickets by Category</CardTitle>
                  <CardDescription>Distribution of tickets by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ticketCategoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {ticketCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          {ticket && (
            <>
              <CardHeader>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle className="text-xl">{ticket.subject}</CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant={getStatusBadgeVariant(ticket.status)}>
                        {ticket.status}
                      </Badge>
                      <Badge variant={getPriorityBadgeVariant(ticket.priority)}>
                        {ticket.priority} Priority
                      </Badge>
                      <Badge variant="outline">{ticket.category}</Badge>
                    </div>
                    <CardDescription className="mt-2">
                      <div>Opened by: {ticket.customer} ({ticket.customerEmail})</div>
                      <div>Date: {ticket.date}</div>
                      <div>Last Updated: {ticket.lastUpdated}</div>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 mt-2 sm:mt-0">
                    <Select defaultValue={ticket.status}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue placeholder="Change Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select defaultValue={ticket.priority}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue placeholder="Change Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[400px] overflow-y-auto">
                  {ticket.messages.map((message) => (
                    <div 
                      key={message.id}
                      className={`flex ${message.sender === 'customer' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div 
                        className={`flex gap-3 max-w-[80%] ${message.sender === 'customer' ? 'flex-row' : 'flex-row-reverse'}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={message.sender === 'customer' ? 'bg-primary text-white' : 'bg-secondary text-black'}>
                            {message.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div 
                          className={`p-3 rounded-lg ${message.sender === 'customer' ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{message.name}</span>
                            <span className="text-xs opacity-70">{message.time}</span>
                          </div>
                          <p className="text-sm">{message.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="flex flex-col gap-2">
                  <Textarea 
                    placeholder="Type your reply here..."
                    className="min-h-[100px]"
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button onClick={handleSubmitReply} disabled={!newReply.trim()} className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Send Reply
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      )}
    </div>
  );
};

export default Support;
