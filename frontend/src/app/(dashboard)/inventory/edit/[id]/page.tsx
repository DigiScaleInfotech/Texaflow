"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Loader } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchProductById, updateProduct } from "@/store/slices/productSlice";
import { toast } from "@/utils/toast";
import ProductForm from "@/components/inventory/ProductForm";

export default function EditInventoryPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentProduct, loading } = useAppSelector((state) => state.product);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch product data on mount
  useEffect(() => {
    const loadProduct = async () => {
      try {
        await dispatch(fetchProductById(params.id)).unwrap();
      } catch (error) {
        console.error("Failed to load product:", error);
        toast.error("Failed to load product details");
        router.push("/inventory");
      }
    };

    loadProduct();
  }, [dispatch, params.id, router]);

  const handleSaveProduct = async (productData: any) => {
    setIsSubmitting(true);
    try {
      // Build FormData for file upload
      const data = productData;

      await dispatch(
        updateProduct({
          id: params.id,
          productData: productData,
        })
      ).unwrap();
      console.log("Product updated successfully from page:", data , productData);
      toast.success("Product updated successfully");
      // router.push("/inventory");
    } catch (error) {
      console.error("Failed to update product:", error);
      toast.error("Failed to update product. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !currentProduct) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Loader className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  console.log(currentProduct, "currentProduct");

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
            Edit Product
          </h1>
        </div>
      </div>

      <ProductForm
        initialData={currentProduct}
        onSave={handleSaveProduct}
        isSubmitting={isSubmitting}
      />
    </motion.div>
  );
}
