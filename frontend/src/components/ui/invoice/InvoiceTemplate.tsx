import React from "react";
import Image from "next/image";
import { formatDate } from "@/utils/date";

interface InvoiceItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface InvoiceProps {
  invoiceNumber: string;
  issueDate: string | Date;
  dueDate: string | Date;
  customerName: string;
  customerAddress?: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
  companyLogo?: string;
  companyAddress?: string;
  companyEmail?: string;
  companyPhone?: string;
  companyGST?: string;
  items: InvoiceItem[];
  subtotal: number;
  gstRate?: number;
  gstAmount?: number;
  discount?: number;
  total: number;
  notes?: string;
  paymentTerms?: string;
  className?: string;
}

const InvoiceTemplate: React.FC<InvoiceProps> = ({
  invoiceNumber,
  issueDate,
  dueDate,
  customerName,
  customerAddress,
  customerEmail,
  customerPhone,
  companyName = "TexaFlow CRM",
  companyLogo = "/logo.png",
  companyAddress = "123 Business Park, Industrial Area, Surat, Gujarat, India",
  companyEmail = "texaflowtextile.in@gmail.com",
  companyPhone = "+91 1234567890",
  companyGST = "GSTIN-1234567890",
  items,
  subtotal,
  gstRate = 18,
  gstAmount,
  discount = 0,
  total,
  notes,
  paymentTerms = "Payment due within 30 days",
  className = "",
}) => {
  // Calculate GST amount if not provided
  const calculatedGstAmount =
    gstAmount ?? (subtotal - discount) * (gstRate / 100);

  // Format dates
  const formattedIssueDate = formatDate(new Date(issueDate), "dd/MM/yyyy");
  const formattedDueDate = formatDate(new Date(dueDate), "dd/MM/yyyy");

  return (
    <div
      className={`bg-white text-gray-900 p-8 max-w-4xl mx-auto ${className}`}
    >
      {/* Invoice Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">INVOICE</h1>
          <p className="text-gray-600 mt-1">#{invoiceNumber}</p>
        </div>
        <div className="text-right">
          <div className="w-24 h-24 relative">
            {companyLogo && (
              <Image
                src={companyLogo}
                alt={companyName}
                fill
                className="object-contain"
                onError={(e) => {
                  // Fallback if logo fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            )}
          </div>
          <h2 className="text-xl font-semibold mt-2">{companyName}</h2>
        </div>
      </div>

      {/* Dates and Reference */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div>
          <h3 className="text-gray-500 font-medium mb-1">Invoice To:</h3>
          <p className="font-medium">{customerName}</p>
          {customerAddress && (
            <p className="text-gray-600">{customerAddress}</p>
          )}
          {customerEmail && <p className="text-gray-600">{customerEmail}</p>}
          {customerPhone && <p className="text-gray-600">{customerPhone}</p>}
        </div>
        <div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-gray-500 font-medium mb-1">Invoice Date:</h3>
              <p>{formattedIssueDate}</p>
            </div>
            <div>
              <h3 className="text-gray-500 font-medium mb-1">Due Date:</h3>
              <p>{formattedDueDate}</p>
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-gray-500 font-medium mb-1">Company Details:</h3>
            <p className="text-gray-600 text-sm">{companyAddress}</p>
            <p className="text-gray-600 text-sm">
              {companyPhone} | {companyEmail}
            </p>
            <p className="text-gray-600 text-sm">GST: {companyGST}</p>
          </div>
        </div>
      </div>

      {/* Invoice Items */}
      <table className="w-full mb-8 text-left">
        <thead>
          <tr className="border-b-2 border-gray-200">
            <th className="py-2 font-semibold">Item</th>
            <th className="py-2 font-semibold text-right">Qty</th>
            <th className="py-2 font-semibold text-right">Unit Price</th>
            <th className="py-2 font-semibold text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-gray-200">
              <td className="py-3">
                <div className="font-medium">{item.name}</div>
                {item.description && (
                  <div className="text-sm text-gray-600">
                    {item.description}
                  </div>
                )}
              </td>
              <td className="py-3 text-right">{item.quantity}</td>
              <td className="py-3 text-right">
                ₹{item.unitPrice.toLocaleString("en-IN")}
              </td>
              <td className="py-3 text-right">
                ₹{item.total.toLocaleString("en-IN")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-64">
          <div className="flex justify-between py-2">
            <span className="font-medium">Subtotal:</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between py-2 text-green-600">
              <span className="font-medium">Discount:</span>
              <span>-₹{discount.toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between py-2">
            <span className="font-medium">GST ({gstRate}%):</span>
            <span>₹{calculatedGstAmount.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between py-2 border-t border-gray-200 font-bold text-lg">
            <span>Total:</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Notes and Terms */}
      <div className="border-t border-gray-200 pt-4">
        {notes && (
          <div className="mb-4">
            <h3 className="font-medium mb-2">Notes:</h3>
            <p className="text-gray-600">{notes}</p>
          </div>
        )}
        <div>
          <h3 className="font-medium mb-2">Terms and Conditions:</h3>
          <p className="text-gray-600">{paymentTerms}</p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceTemplate;
