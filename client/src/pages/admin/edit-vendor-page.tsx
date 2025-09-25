import React from 'react';
import { VendorForm } from '@/components/admin/vendor-form';
import { useParams } from 'wouter';

export default function EditVendorPage() {
  const { id } = useParams();
  const vendorId = id ? parseInt(id) : undefined;

  if (!vendorId) {
    return <div>Invalid vendor ID</div>;
  }

  return <VendorForm vendorId={vendorId} />;
}