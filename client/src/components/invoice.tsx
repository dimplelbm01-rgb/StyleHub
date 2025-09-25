import React from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Printer } from 'lucide-react';

interface InvoiceItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  variant?: string;
}

interface InvoiceData {
  id: number;
  orderNumber: string;
  createdAt: string;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  billingAddress: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone?: string;
  };
  items: InvoiceItem[];
}

interface InvoiceProps {
  invoiceData: InvoiceData;
  showActions?: boolean;
}

const Invoice: React.FC<InvoiceProps> = ({ invoiceData, showActions = true }) => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create a new window with the invoice content
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invoice ${invoiceData.orderNumber}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              color: #333;
            }
            .invoice-container { 
              max-width: 800px; 
              margin: 0 auto; 
              background: white;
            }
            .header { 
              border-bottom: 2px solid #d50532; 
              padding-bottom: 20px; 
              margin-bottom: 30px;
            }
            .company-name { 
              font-size: 28px; 
              font-weight: bold; 
              color: #d50532; 
              margin-bottom: 5px;
            }
            .invoice-title { 
              font-size: 24px; 
              font-weight: bold; 
              margin: 20px 0;
            }
            .invoice-info { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 30px;
            }
            .billing-address { 
              margin-bottom: 30px;
            }
            .address-title { 
              font-weight: bold; 
              margin-bottom: 10px; 
              font-size: 16px;
            }
            .items-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 30px;
            }
            .items-table th, .items-table td { 
              border: 1px solid #ddd; 
              padding: 12px; 
              text-align: left;
            }
            .items-table th { 
              background-color: #f8f9fa; 
              font-weight: bold;
            }
            .items-table .text-right { 
              text-align: right;
            }
            .totals { 
              margin-left: auto; 
              width: 300px;
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              padding: 8px 0;
            }
            .total-row.final { 
              border-top: 2px solid #333; 
              font-weight: bold; 
              font-size: 18px;
            }
            .status-badge { 
              padding: 4px 12px; 
              border-radius: 20px; 
              font-size: 12px; 
              font-weight: bold; 
              text-transform: uppercase;
            }
            .status-paid { 
              background-color: #d4edda; 
              color: #155724;
            }
            .status-pending { 
              background-color: #fff3cd; 
              color: #856404;
            }
            .status-processing { 
              background-color: #cce7ff; 
              color: #004085;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="header">
              <div class="company-name">StyleHub.</div>
              <div>E-commerce Platform</div>
            </div>
            
            <div class="invoice-title">INVOICE</div>
            
            <div class="invoice-info">
              <div>
                <strong>Invoice Number:</strong> ${invoiceData.orderNumber}<br>
                <strong>Invoice Date:</strong> ${format(new Date(invoiceData.createdAt), 'MMM dd, yyyy')}<br>
                <strong>Status:</strong> <span class="status-badge status-${invoiceData.status}">${invoiceData.status}</span>
              </div>
            </div>
            
            <div class="billing-address">
              <div class="address-title">Bill To:</div>
              <div>
                ${invoiceData.billingAddress.firstName} ${invoiceData.billingAddress.lastName}<br>
                ${invoiceData.billingAddress.address}<br>
                ${invoiceData.billingAddress.city}, ${invoiceData.billingAddress.state} ${invoiceData.billingAddress.zipCode}<br>
                ${invoiceData.billingAddress.country}<br>
                ${invoiceData.billingAddress.email}${invoiceData.billingAddress.phone ? '<br>' + invoiceData.billingAddress.phone : ''}
              </div>
            </div>
            
            <table class="items-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th class="text-right">Qty</th>
                  <th class="text-right">Price</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoiceData.items.map(item => `
                  <tr>
                    <td>
                      ${item.productName}
                      ${item.variant ? `<br><small style="color: #666;">${item.variant}</small>` : ''}
                    </td>
                    <td class="text-right">${item.quantity}</td>
                    <td class="text-right">$${item.price.toFixed(2)}</td>
                    <td class="text-right">$${item.total.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <div class="totals">
              <div class="total-row">
                <span>Subtotal:</span>
                <span>$${invoiceData.subtotal.toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Tax:</span>
                <span>$${invoiceData.tax.toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Shipping:</span>
                <span>$${invoiceData.shipping.toFixed(2)}</span>
              </div>
              <div class="total-row final">
                <span>Total:</span>
                <span>$${invoiceData.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </body>
        </html>
      `);
      printWindow.document.close();
      
      // Trigger download
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  return (
    <div className="invoice-container">
      {showActions && (
        <div className="flex gap-2 mb-6 no-print">
          <Button onClick={handlePrint} variant="outline" className="flex items-center gap-2">
            <Printer className="w-4 h-4" />
            Print Invoice
          </Button>
          <Button onClick={handleDownload} variant="outline" className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Download PDF
          </Button>
        </div>
      )}

      <Card className="max-w-4xl mx-auto">
        <CardHeader className="border-b-2 border-[#d50532] pb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-[#d50532] mb-2">StyleHub.</h1>
              <p className="text-gray-600">E-commerce Platform</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">INVOICE</h2>
              <p className="text-sm text-gray-600">
                #{invoiceData.orderNumber}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="font-semibold mb-2">Invoice Details:</h3>
              <p className="text-sm text-gray-600">
                <strong>Invoice Number:</strong> {invoiceData.orderNumber}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Invoice Date:</strong> {format(new Date(invoiceData.createdAt), 'MMM dd, yyyy')}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Status:</strong> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  invoiceData.status === 'paid' ? 'bg-green-100 text-green-800' :
                  invoiceData.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {invoiceData.status.toUpperCase()}
                </span>
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Bill To:</h3>
              <div className="text-sm text-gray-600">
                <p>{invoiceData.billingAddress.firstName} {invoiceData.billingAddress.lastName}</p>
                <p>{invoiceData.billingAddress.address}</p>
                <p>{invoiceData.billingAddress.city}, {invoiceData.billingAddress.state} {invoiceData.billingAddress.zipCode}</p>
                <p>{invoiceData.billingAddress.country}</p>
                <p>{invoiceData.billingAddress.email}</p>
                {invoiceData.billingAddress.phone && <p>{invoiceData.billingAddress.phone}</p>}
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold">Item</th>
                    <th className="text-right py-3 px-4 font-semibold">Qty</th>
                    <th className="text-right py-3 px-4 font-semibold">Price</th>
                    <th className="text-right py-3 px-4 font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.items.map((item) => (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          {item.variant && (
                            <p className="text-sm text-gray-500">{item.variant}</p>
                          )}
                        </div>
                      </td>
                      <td className="text-right py-3 px-4">{item.quantity}</td>
                      <td className="text-right py-3 px-4">${item.price.toFixed(2)}</td>
                      <td className="text-right py-3 px-4 font-medium">${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span>Subtotal:</span>
                <span>${invoiceData.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span>Tax:</span>
                <span>${invoiceData.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span>Shipping:</span>
                <span>${invoiceData.shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-3 border-t-2 border-gray-800 font-bold text-lg">
                <span>Total:</span>
                <span>${invoiceData.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Invoice;