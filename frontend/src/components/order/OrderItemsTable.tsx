import React from "react";
import { Edit, Trash2 } from "lucide-react";
import Image from "next/image";

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
  imageUrl?: string;
  productImageUrl?: string;
  image?: string;
}

interface OrderItemsTableProps {
  items: OrderItem[];
  onRemoveItem: (index: number) => void;
  onEditItem: (index: number) => void;
  readOnly?: boolean;
}

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({
  items,
  onRemoveItem,
  onEditItem,
  readOnly = false,
}) => {
  // Function to get the best available image URL
  const getImageUrl = (item: OrderItem): string => {
    return (
      item.imageUrl ||
      item.productImageUrl ||
      item.image ||
      "/placeholder-product.png"
    );
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg">
        No items added to this order yet. Click "Add Product" to select
        products.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400 w-12"></th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500 dark:text-gray-400">
              Product
            </th>
            <th className="px-4 py-2 text-right text-sm font-medium text-gray-500 dark:text-gray-400">
              Price
            </th>
            <th className="px-4 py-2 text-right text-sm font-medium text-gray-500 dark:text-gray-400">
              Quantity
            </th>
            <th className="px-4 py-2 text-right text-sm font-medium text-gray-500 dark:text-gray-400">
              Total
            </th>
            {!readOnly && (
              <th className="px-4 py-2 text-center text-sm font-medium text-gray-500 dark:text-gray-400 w-24">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr
              key={`${item.productId}-${index}`}
              className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <td className="px-4 py-3">
                <div className="h-10 w-10 rounded overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <Image
                    src={getImageUrl(item)}
                    alt={item.productName}
                    width={40}
                    height={40}
                    className="object-cover h-full w-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/placeholder-product.png";
                    }}
                  />
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                {item.productName}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white text-right">
                ₹{item.price.toLocaleString()}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900 dark:text-white text-right">
                {item.quantity}
              </td>
              <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white text-right">
                ₹{item.total.toLocaleString()}
              </td>
              {!readOnly && (
                <td className="px-4 py-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEditItem(index)}
                    className="p-1 text-blue-500 hover:text-blue-700 transition-colors"
                    title="Edit item"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(index)}
                    className="p-1 text-red-500 hover:text-red-700 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrderItemsTable;
