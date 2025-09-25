import React, { useState } from 'react';
import AdminSidebar from '@/components/admin/sidebar';
import OrderList from '@/components/admin/order-list';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRegional } from "@/contexts/regional-context";

const AdminOrders: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const { formatCurrency } = useRegional();

  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 fixed inset-y-0 z-50 hidden md:block">
        <AdminSidebar />
      </div>

      <div className="flex-1 md:ml-64">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Order Management</h1>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Orders</CardTitle>
              <CardDescription>
                Manage and track customer orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-5 mb-8">
                  <TabsTrigger value="all">All Orders</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="processing">Processing</TabsTrigger>
                  <TabsTrigger value="shipped">Shipped</TabsTrigger>
                  <TabsTrigger value="delivered">Delivered</TabsTrigger>
                </TabsList>

                <TabsContent value="all">
                  <OrderList />
                </TabsContent>

                <TabsContent value="pending">
                  <OrderList status="pending" />
                </TabsContent>

                <TabsContent value="processing">
                  <OrderList status="processing" />
                </TabsContent>

                <TabsContent value="shipped">
                  <OrderList status="shipped" />
                </TabsContent>

                <TabsContent value="delivered">
                  <OrderList status="delivered" />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;