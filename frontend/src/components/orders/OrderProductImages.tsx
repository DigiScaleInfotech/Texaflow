import React from "react";
import Image from "next/image";

interface OrderProductImagesProps {
  items: Array<{
    productImageUrl?: string;
    product?: { imageUrl?: string; image?: string };
  }>;
  maxVisible?: number;
}

const OrderProductImages: React.FC<OrderProductImagesProps> = ({
  items = [],
  maxVisible = 4,
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
        <span className="text-xs text-gray-500 dark:text-gray-400">0</span>
      </div>
    );
  }

  // Get the image URL from each item with fallbacks
  const images = items.map((item) => {
    return (
      item.productImageUrl ||
      item.product?.imageUrl ||
      item.product?.image ||
      "/placeholder-product.png"
    );
  });

  // Limit the number of images to show
  const visibleImages = images.slice(0, maxVisible);
  const hasMore = images.length > maxVisible;
  const extraCount = images.length - maxVisible;

  return (
    <div className="flex -space-x-3">
      {visibleImages.map((imageUrl, index) => (
        <div
          key={index}
          className={`w-8 h-8 rounded-full border-2 border-white dark:border-gray-800 overflow-hidden ${
            index === visibleImages.length - 1 && hasMore ? "relative" : ""
          }`}
          style={{ zIndex: visibleImages.length - index }}
        >
          <img
            src={imageUrl}
            alt={`Product ${index + 1}`}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-product.png";
            }}
          />

          {/* Show the +X indicator on the last visible image */}
          {index === visibleImages.length - 1 && hasMore && (
            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
              <span className="text-xs font-medium text-white">
                +{extraCount}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default OrderProductImages;
