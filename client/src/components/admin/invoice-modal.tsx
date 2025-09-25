import React, { useRef } from "react";
import { Order,OrderItem } from "@shared/schema";
import Invoice from "./invoice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, X } from "lucide-react";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  orderItems: OrderItem[];
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  order,
  orderItems,
}) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

 
  const handlePrint = () => {
    if (invoiceRef.current) {
      const printContent = invoiceRef.current.innerHTML;
      const originalContent = document.body.innerHTML;
      
      document.body.innerHTML = printContent;
      window.print();
      document.body.innerHTML = originalContent;
      window.location.reload();
    }
  };

  const handleDownload = () => {
    if (invoiceRef.current) {
      // Get computed styles from the current document
      const computedStyles = window.getComputedStyle(document.documentElement);
      
      // Create a new window with the invoice content for download
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const invoiceContent = invoiceRef.current.outerHTML;
        
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <title>Invoice-${order.id}-Stylehub</title>
              <script src="https://cdn.tailwindcss.com"></script>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                
                @media print {
                  body { margin: 0; }
                  @page { margin: 0.5in; size: A4; }
                  .print\\:p-6 { padding: 1.5rem !important; }
                  .print\\:shadow-none { box-shadow: none !important; }
                }
                
                * {
                  box-sizing: border-box;
                }
                
                body { 
                  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                  margin: 0; 
                  padding: 20px;
                  color: #111827;
                  background: white;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
                
                /* Ensure all elements maintain their styling */
                .max-w-4xl { max-width: 56rem; margin: 0 auto; }
                .mx-auto { margin-left: auto; margin-right: auto; }
                .bg-white { background-color: white !important; }
                .p-8 { padding: 2rem; }
                .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
                .flex { display: flex; }
                .justify-between { justify-content: space-between; }
                .justify-end { justify-content: flex-end; }
                .items-start { align-items: flex-start; }
                .items-center { align-items: center; }
                .mb-8 { margin-bottom: 2rem; }
                .mb-4 { margin-bottom: 1rem; }
                .mb-2 { margin-bottom: 0.5rem; }
                .mt-2 { margin-top: 0.5rem; }
                .mt-1 { margin-top: 0.25rem; }
                .gap-3 { gap: 0.75rem; }
                .gap-4 { gap: 1rem; }
                .gap-8 { gap: 2rem; }
                .w-8 { width: 2rem; }
                .w-80 { width: 20rem; }
                .h-8 { height: 2rem; }
                .w-1\\.5 { width: 0.375rem; }
                .h-1\\.5 { height: 0.375rem; }
                .bg-red-600 { background-color: #dc2626 !important; }
                .bg-red-50 { background-color: #fef2f2 !important; }
                .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
                .text-2xl { font-size: 1.5rem; line-height: 2rem; }
                .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
                .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
                .text-xs { font-size: 0.75rem; line-height: 1rem; }
                .font-bold { font-weight: 700; }
                .font-semibold { font-weight: 600; }
                .font-medium { font-weight: 500; }
                .text-gray-900 { color: #111827; }
                .text-gray-600 { color: #4b5563; }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                .grid { display: grid; }
                .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                .grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
                .col-span-2 { grid-column: span 2 / span 2; }
                .col-span-6 { grid-column: span 6 / span 6; }
                .space-y-2 > * + * { margin-top: 0.5rem; }
                .space-y-4 > * + * { margin-top: 1rem; }
                .whitespace-pre-line { white-space: pre-line; }
                .px-4 { padding-left: 1rem; padding-right: 1rem; }
                .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
                .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
                .pt-8 { padding-top: 2rem; }
                .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
                .border-t { border-top: 1px solid #e5e7eb; }
                hr { border: none; border-top: 1px solid #e5e7eb; margin: 0.5rem 0; }
                
                /* Grid system for layout */
                .grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
                .col-span-6 { grid-column: span 6 / span 6; }
                .col-span-2 { grid-column: span 2 / span 2; }
                
                /* Separator styles */
                hr[data-orientation="horizontal"] {
                  border: none;
                  border-top: 1px solid #e5e7eb;
                  margin: 0.5rem 0;
                  height: 1px;
                }
              </style>
            </head>
            <body>
              ${invoiceContent}
              <script>
                // Configure Tailwind for this document
                tailwind.config = {
                  corePlugins: {
                    preflight: false,
                  }
                };
                
                // Trigger download/print dialog
                window.onload = function() {
                  setTimeout(function() {
                    window.print();
                  }, 1000);
                };
                
                // Close window after print dialog
                window.onafterprint = function() {
                  window.close();
                };
              </script>
            </body>
          </html>
        `);
        
        printWindow.document.close();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle>Invoice #{order.id}</DialogTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="flex items-center gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </DialogHeader>
        
        <div className="mt-4">
          <Invoice
            ref={invoiceRef}
            order={order}
            orderItems={orderItems}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InvoiceModal;