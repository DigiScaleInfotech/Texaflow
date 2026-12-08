import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import Image from "next/image";

interface OrderItemEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any;
  onSave: (item: any) => void;
}

export default function OrderItemEditModal({
  isOpen,
  onClose,
  item,
  onSave,
}: OrderItemEditModalProps) {
  const [editedItem, setEditedItem] = useState<any>(null);

  useEffect(() => {
    if (item) {
      setEditedItem({ ...item });
    }
  }, [item]);

  if (!isOpen || !editedItem) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;

    // Convert numeric inputs to numbers
    const processedValue =
      type === "number" ? (value === "" ? "" : Number(value)) : value;

    setEditedItem({ ...editedItem, [name]: processedValue });

    // Update total if quantity or price changes
    if (name === "quantity" || name === "price") {
      const quantity =
        name === "quantity" ? Number(value) : Number(editedItem.quantity);
      const price = name === "price" ? Number(value) : Number(editedItem.price);
      setEditedItem((prev: any) => ({
        ...prev,
        total: quantity * price,
      }));
    }
  };

  const handleSave = () => {
    // Ensure numeric values are properly set
    const finalItem = {
      ...editedItem,
      quantity: Number(editedItem.quantity) || 0,
      price: Number(editedItem.price) || 0,
      carton: Number(editedItem.carton) || 0,
      total: Number(editedItem.total) || 0,
    };

    onSave(finalItem);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Edit Order Item
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-md overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700">
              <Image
                src={editedItem.imageUrl || "/placeholder-product.png"}
                alt={editedItem.productName || "Product"}
                width={48}
                height={48}
                className="object-cover h-full w-full"
              />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900 dark:text-white">
                {editedItem.productName}
              </h4>
              <p className="text-sm text-gray-500">
                ID: {editedItem.productId}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Product Name
            </label>
            <input
              type="text"
              name="productName"
              value={editedItem.productName || ""}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Quantity
              </label>
              <input
                type="number"
                name="quantity"
                min="1"
                value={editedItem.quantity || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                carton
              </label>
              <input
                type="number"
                name="carton"
                min="0"
                value={editedItem.carton || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={editedItem.price || ""}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Total (₹)
              </label>
              <input
                type="number"
                name="total"
                min="0"
                step="0.01"
                value={(editedItem.total || 0).toFixed(2)}
                readOnly
                className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <input
              type="text"
              name="notes"
              value={editedItem.notes || ""}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
              placeholder="Add any notes here"
            />
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
