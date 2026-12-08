import { cn } from "@/utils/cn";

interface SkeletonProps {
  className?: string;
}

/**
 * Skeleton component for loading states
 *
 * @param props SkeletonProps
 * @returns Skeleton component
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200 dark:bg-gray-800",
        className
      )}
    />
  );
}
