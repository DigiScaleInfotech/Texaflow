"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchOrderById } from "@/store/slices/orderSlice";
import { toast } from "@/utils/toast";
import OrderForm from "@/components/order/OrderForm";
import { useRouter } from "next/navigation";

export default function EditOrderPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [orderData, setOrderData] = useState<any>(null);

  // Fix the selector to use state.orders instead of state.order
  const { currentOrder, loading, error } = useAppSelector(
    (state: any) =>
      state.orders || { currentOrder: null, loading: false, error: null }
  );

  // Load order data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        await dispatch(fetchOrderById(params.id)).unwrap();
      } catch (error) {
        toast.error("Failed to load order details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dispatch, params.id]);

  // When currentOrder is updated in the Redux store, update our local state
  useEffect(() => {
    if (currentOrder) {
      setOrderData(currentOrder);
    }
  }, [currentOrder]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/orders/${params.id}`}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Order
          </h1>
        </div>
      </div>

      {orderData ? (
        <OrderForm
          initialData={orderData}
          isEdit={true}
          onSuccess={() => router.push(`/orders/${params.id}`)}
        />
      ) : (
        <div className="text-center py-8 text-gray-500">
          Order not found or failed to load.
        </div>
      )}
    </motion.div>
  );
}
