"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useAppDispatch } from "@/hooks/redux";
import { createProduct } from "@/store/slices/productSlice";
import { toast } from "@/utils/toast";
import ProductForm from "@/components/inventory/ProductForm";

export default function AddInventoryPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveProduct = async (productData: any) => {
    setIsSubmitting(true);
    try {
      await dispatch(createProduct(productData)).unwrap();
      toast.success("Product added successfully");
      router.push("/inventory");
    } catch (error : any) {
      console.error("Failed to add product:", error.error);
      toast.error("Failed to add product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/inventory"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Add New Product
          </h1>
        </div>
      </div>

      <ProductForm onSave={handleSaveProduct} isSubmitting={isSubmitting} />
    </motion.div>
  );
}
