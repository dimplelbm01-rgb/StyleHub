import React from 'react';
import AdminSidebar from '@/components/admin/sidebar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Rocket, Clock, AlertCircle, Construction } from 'lucide-react';

const AdminShipping: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 fixed inset-y-0 z-50 hidden md:block">
        <AdminSidebar />
      </div>
      
      <div className="flex-1 md:ml-64">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Shipping & Delivery</h1>
          
          <Card className="mb-8 bg-primary/10 border-primary">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Construction className="h-6 w-6 mr-2" />
                Coming Soon
              </CardTitle>
              <CardDescription>
                The Shipping and Delivery module is currently under development
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-white rounded-md mb-6">
                <p className="text-lg">
                  We're working on advanced shipping features to make your e-commerce experience even better. This module will allow you to:
                </p>
                
                <ul className="mt-4 space-y-3">
                  <li className="flex items-start">
                    <Rocket className="h-5 w-5 mr-2 text-primary-foreground mt-0.5" />
                    <span>Configure multiple shipping methods and carriers</span>
                  </li>
                  <li className="flex items-start">
                    <Rocket className="h-5 w-5 mr-2 text-primary-foreground mt-0.5" />
                    <span>Set up zone-based shipping rates and rules</span>
                  </li>
                  <li className="flex items-start">
                    <Rocket className="h-5 w-5 mr-2 text-primary-foreground mt-0.5" />
                    <span>Calculate shipping costs based on weight, dimensions, and distance</span>
                  </li>
                  <li className="flex items-start">
                    <Rocket className="h-5 w-5 mr-2 text-primary-foreground mt-0.5" />
                    <span>Print shipping labels and manage order fulfillment</span>
                  </li>
                  <li className="flex items-start">
                    <Rocket className="h-5 w-5 mr-2 text-primary-foreground mt-0.5" />
                    <span>Track shipments and provide delivery updates to customers</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-white rounded-md p-4">
                <div className="flex items-center mb-4">
                  <Clock className="h-5 w-5 mr-2 text-secondary-foreground" />
                  <h3 className="font-medium">Expected Release Timeline</h3>
                </div>
                
                <div className="relative pl-6 border-l-2 border-dashed border-gray-300 space-y-4">
                  <div className="relative">
                    <div className="absolute -left-[25px] w-4 h-4 rounded-full bg-primary"></div>
                    <p className="font-medium">Initial Planning Phase</p>
                    <p className="text-sm text-gray-600">Completed</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[25px] w-4 h-4 rounded-full bg-primary"></div>
                    <p className="font-medium">Development Phase</p>
                    <p className="text-sm text-gray-600">In Progress</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[25px] w-4 h-4 rounded-full bg-gray-300"></div>
                    <p className="font-medium">Beta Testing</p>
                    <p className="text-sm text-gray-600">Starting Next Month</p>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute -left-[25px] w-4 h-4 rounded-full bg-gray-300"></div>
                    <p className="font-medium">Full Release</p>
                    <p className="text-sm text-gray-600">Coming Q2 2024</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4 bg-white p-4 rounded-md">
                <div className="flex items-center text-amber-600">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  <span>Want to be notified when this feature launches?</span>
                </div>
                
                <Button>Join the Waitlist</Button>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Current Shipping Settings</CardTitle>
              <CardDescription>
                Basic shipping configuration in use until the full module is released
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border rounded-md p-4">
                    <h3 className="font-medium mb-2">Standard Shipping</h3>
                    <p className="text-sm text-gray-600 mb-4">3-5 business days</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm">Orders under ₹50: <span className="font-medium">₹5.99</span></p>
                        <p className="text-sm">Orders over ₹50: <span className="font-medium text-green-600">FREE</span></p>
                      </div>
                      <p className="text-xs text-gray-500">Default</p>
                    </div>
                  </div>
                  
                  <div className="border rounded-md p-4">
                    <h3 className="font-medium mb-2">Express Shipping</h3>
                    <p className="text-sm text-gray-600 mb-4">1-2 business days</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm">Flat rate: <span className="font-medium">₹14.99</span></p>
                      </div>
                      <p className="text-xs text-gray-500">Optional</p>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-md p-4">
                  <h3 className="font-medium mb-2">Shipping Restrictions</h3>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Currently only shipping within the United States</li>
                    <li>• Alaska and Hawaii may have extended delivery times</li>
                    <li>• PO boxes are accepted for standard shipping only</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminShipping;
