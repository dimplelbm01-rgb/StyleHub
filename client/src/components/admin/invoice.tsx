import React, { forwardRef } from "react";
import { Order, OrderItem } from "@shared/schema";
import { formatPrice, formatDate } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import PageLoader from "@/Loader/PageLoader";

interface InvoiceProps {
  order: Order;
  orderItems: OrderItem[];
  companyInfo?: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
}

const Invoice = forwardRef<HTMLDivElement, InvoiceProps>(
  ({ order, orderItems, companyInfo }, ref) => {
   

    // Calculate totals
    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = 0.19; // 19% VAT
    const taxAmount = subtotal * taxRate;
    const discountAmount = 0; // Can be calculated based on coupons if available
    const total = subtotal + taxAmount - discountAmount;


    // store invoice setting api

     const { data: orderData, isLoading } = useQuery<storeSetting[]>({
        queryKey: ['/api/user/get_order_setting'],
        queryFn: async () => {
            const response = await fetch("/api/user/get_order_setting", {
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            console.log("response", response);
            if (!response.ok) {
                throw new Error(`Failed to fetch site configuration: ${response.status}`);
            }
            return response.json();
        },
    });


     const defaultCompanyInfo = orderData?.map((item) => ({
      name: item.storeName || "Stylehub",
      address: item.storeAddress || "Main street, Number 0678,\nSouth Mountain, YK",
      phone: item.storePhoneNumber || "(+43) 123 456 7890",
      email: item.storeEmail || "hello@stylehub.com",
    }))[0] || {
      name: "Stylehub",
      address: "Main street, Number 0678,\nSouth Mountain, YK",
      phone: "(+43) 123 456 7890",
      email: "hello@stylehub.com",
    };

    const company = companyInfo || defaultCompanyInfo;
    console.log("orderSetting", orderData);

    return (
      <div>
      {isLoading && <PageLoader />}
      <div ref={ref} className="max-w-4xl mx-auto bg-white p-8 print:p-6 print:shadow-none shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
              {/* <div className="grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-white"></div>
                <div className="w-1.5 h-1.5 bg-white"></div>
                <div className="w-1.5 h-1.5 bg-white"></div>
                <div className="w-1.5 h-1.5 bg-white"></div>
              </div> */}

              <img src={orderData?.[0]?.logo || '/default-logo.png'} alt="Company Logo" className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">{company.name}</h1>
              <p className="text-sm text-gray-600">{orderData?.[0]?.storeWebsiteUrl || 'No website URL provided.'}</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">INVOICE</h2>
            <p className="text-gray-600">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        {/* Company and Customer Info */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Store Address</h3>
              <p className="text-sm text-gray-600 whitespace-pre-line">{company.address}</p>
              <p className="text-sm text-gray-600 mt-2">{company.phone}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Invoice Number</h3>
              <p className="text-sm text-gray-600">INV-{order.id.toString().padStart(6, '0')}</p>
            </div>
          </div>
          <div>
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">To:</h3>
              <p className="text-sm text-gray-600">Customer #{order.userId || 'Guest'}</p>
              <p className="text-sm text-gray-600 whitespace-pre-line mt-1">{order.shippingAddress}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Total Due:</h3>
              <p className="text-xl font-bold text-gray-900">{formatPrice(order.total)}</p>
            </div>
          </div>
        </div>
        {/* Items Table */}
        <div className="mb-8">
          <div className="bg-red-50 px-4 py-3 mb-4">
            <div className="grid grid-cols-12 gap-4 text-sm font-semibold text-gray-900">
              <div className="col-span-6">ITEM DESCRIPTION</div>
              <div className="col-span-2 text-center">UNIT PRICE</div>
              <div className="col-span-2 text-center">QTY</div>
              <div className="col-span-2 text-right">TOTAL</div>
            </div>
          </div>
          
          <div className="space-y-4">
            {orderItems.map((item, index) => (
              <div key={item.id}>
                <div className="grid grid-cols-12 gap-4 text-sm py-2">
                  <div className="col-span-6">
                    <p className="font-medium text-gray-900">Product #{item.productId}</p>
                    <p className="text-gray-600 text-xs mt-1">
                      {item.variantColor && `Color: ${item.variantColor}`}
                      {item.variantColor && item.variantSize && ', '}
                      {item.variantSize && `Size: ${item.variantSize}`}
                    </p>
                  </div>
                  <div className="col-span-2 text-center text-gray-900">
                    {formatPrice(item.price)}
                  </div>
                  <div className="col-span-2 text-center text-gray-900">
                    {item.quantity}
                  </div>
                  <div className="col-span-2 text-right font-medium text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
                {index < orderItems.length - 1 && (
                  <Separator className="my-2" />
                )}
              </div>
            ))}
          </div>
        </div>
        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-80">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">SUBTOTAL</span>
                <span className="text-gray-900">{formatPrice(subtotal)}</span>
              </div>
              {/* <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax Vat 19%</span>
                <span className="text-gray-900">{formatPrice(taxAmount)}</span>
              </div> */}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax </span>
                <span className="text-gray-900">{order.tax}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">DISCOUNT 5%</span>
                  <span className="text-gray-900">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span className="text-gray-900">TOTAL DUE</span>
                <span className="text-gray-900">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
        {/* Footer */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Payment Method</h3>
            <p className="text-sm text-gray-600 capitalize">{order.paymentMethod}</p>
            <p className="text-sm text-gray-600 mt-1">{company.email}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Terms & Conditions</h3>
            <p className="text-xs text-gray-600">
              {orderData?.[0]?.footer || 'No terms and conditions provided.'}
            </p>
          </div>
        </div>
      </div>
      </div>
    );
  }
);

Invoice.displayName = "Invoice";

export default Invoice;