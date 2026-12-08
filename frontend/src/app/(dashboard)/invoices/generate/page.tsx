"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import InvoicePDF from "@/components/invoice/InvoicePDF";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GenerateInvoicePage() {
  const router = useRouter();

  // State for invoice data (could be populated from form or API)
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: "INV2024001",
    date: new Date().toLocaleDateString(),
    customerName: "ABC Textiles Ltd.",
    customerAddress: "123 Textile Market, Surat, Gujarat",
    customerGST: "24ABCDE1234F1Z5",
    customerState: "24-Gujarat",
    broker: "Direct",
    items: [
      {
        id: 1,
        description: "12 VSF",
        quantity: 198,
        weight: 0,
        cartoon: 0,
        rate: 5100.0,
        amount: 1009800.0,
      },
    ],
    bankDetails: {
      name: "State Bank of India",
      accountNumber: "12345678901234",
      ifsc: "SBIN0012345",
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/invoices"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Generate Invoice
          </h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice Preview</CardTitle>
          <CardDescription>
            Preview and download your invoice in PDF format
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InvoicePDF {...invoiceData} />
        </CardContent>
      </Card>
    </div>
  );
}
