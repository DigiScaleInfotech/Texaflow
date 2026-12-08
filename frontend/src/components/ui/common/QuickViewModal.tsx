import React from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Add a simple error boundary for modal content
class ModalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    // If the error is a Next.js dynamic import error, show a specific message
    if (
      error &&
      typeof error.message === "string" &&
      error.message.includes(
        "Cannot read properties of null (reading 'default')"
      )
    ) {
      return { hasError: true };
    }
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center text-red-500">
          There was a problem rendering this view. Please check that all images
          and dynamic imports use valid static paths or plain{" "}
          <code>&lt;img&gt;</code> tags.
        </div>
      );
    }
    return this.props.children;
  }
}

interface QuickViewProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const QuickViewModal: React.FC<QuickViewProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center overflow-hidden -top-9"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
              type: "spring",
              damping: 80,
              stiffness: 500,
              mass: 0.6,
              duration: 0.05,
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-gray-900 max-h-[90vh] overflow-y-auto shadow-xl rounded-xl"
          >
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {title}
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4">
              <ModalErrorBoundary>{children}</ModalErrorBoundary>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickViewModal;
