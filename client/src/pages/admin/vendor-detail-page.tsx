import React from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Loader2, Edit, ArrowLeft } from 'lucide-react';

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
  zipCode?: string;
  country?: string;
  description?: string;
  logo?: string;
  website?: string;
  socialMedia?: string;
  paymentInformation?: string;
  returnPolicy?: string;
  shippingPolicy?: string;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  createdAt?: string;
}

export default function VendorDetailPage() {
  const { slug } = useParams();
  const [, navigate] = useLocation();

  // Fetch vendor data
  const { data: vendor, isLoading, error } = useQuery<Vendor>({
    queryKey: [`/api/admin/vendors/slug/${slug}`],
    queryFn: async () => {
      const response = await fetch(`/api/admin/vendors/slug/${slug}`);
      if (!response.ok) {
        throw new Error(`Error fetching vendor: ${response.statusText}`);
      }
      return response.json();
    }
  });

  // Format date function
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="p-4 rounded-md bg-red-50 text-red-500">
        <p>Error loading vendor: {(error as Error)?.message || 'Vendor not found'}</p>
        <Button 
          variant="outline" 
          className="mt-4"
          onClick={() => navigate('/admin/vendors')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Vendors
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/admin/vendors')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <h1 className="text-2xl font-bold">{vendor.name}</h1>
          <Badge
            className={
              vendor.verificationStatus === 'verified'
                ? 'bg-green-500'
                : vendor.verificationStatus === 'pending'
                ? 'bg-yellow-500'
                : 'bg-gray-500'
            }
          >
            {vendor.verificationStatus || 'Unverified'}
          </Badge>
        </div>
        
        <Button 
          onClick={() => navigate(`/admin/vendors/${vendor.id}/edit`)}
        >
          <Edit className="mr-2 h-4 w-4" /> Edit Vendor
        </Button>
      </div>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-muted-foreground">Email:</span>
              <p className="font-medium">{vendor.email}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Phone:</span>
              <p className="font-medium">{vendor.phone || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Website:</span>
              <p className="font-medium">
                {vendor.website ? (
                  <a 
                    href={vendor.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {vendor.website}
                  </a>
                ) : (
                  'N/A'
                )}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Created:</span>
              <p className="font-medium">
                {vendor.createdAt ? formatDate(vendor.createdAt) : 'N/A'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-muted-foreground">Address:</span>
              <p className="font-medium">{vendor.address || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">City:</span>
              <p className="font-medium">{vendor.city || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">State:</span>
              <p className="font-medium">{vendor.state || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">ZIP/Postal Code:</span>
              <p className="font-medium">{vendor.zipCode || 'N/A'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Country:</span>
              <p className="font-medium">{vendor.country || 'N/A'}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="md:row-span-2">
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">
              {vendor.description || 'No description provided.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Social Media</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">
              {vendor.socialMedia || 'No social media information provided.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">
              {vendor.paymentInformation || 'No payment information provided.'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Return Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">
              {vendor.returnPolicy || 'No return policy provided.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Shipping Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">
              {vendor.shippingPolicy || 'No shipping policy provided.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}