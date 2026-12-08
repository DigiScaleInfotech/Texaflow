import { toast as sonnerToast } from "sonner";

type ToastType = "success" | "error" | "info" | "warning";

interface ToastOptions {
  duration?: number;
  position?:
    | "bottom-right"
    | "top-right"
    | "bottom-left"
    | "top-left"
    | "top-center"
    | "bottom-center";
  icon?: React.ReactNode;
  description?: string;
  backgroundColor?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
    className?: string;
    style?: React.CSSProperties;
    closeButton?: boolean;
    closeOnClick?: boolean;
    closeOnEscape?: boolean;
    closeOnTimeout?: boolean;
    closeOnInteraction?: boolean;
}

// Base style classes to apply to all toasts
const baseToastClass =
  "bg-white dark:bg-zinc-800  border border-gray-200 dark:border-gray-700 shadow-lg";

// Default options
const defaultOptions: ToastOptions = {
  duration: 5000,
  position: "bottom-right",
};

export const toast = {
  success: (message: string, options?: ToastOptions) => {
    sonnerToast.success(message, {
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    });
  },

  error: (message: string, options?: ToastOptions) => {
    sonnerToast.error(message, {
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    });
  },

  info: (message: string, options?: ToastOptions) => {
    sonnerToast.info(message, {
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    });
  },

  warning: (message: string, options?: ToastOptions) => {
    sonnerToast.warning(message, {
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    });
  },

  custom: (message: string, type: ToastType, options?: ToastOptions) => {
    const toastOptions = {
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    };

    switch (type) {
      case "success":
        sonnerToast.success(message, toastOptions);
        break;
      case "error":
        sonnerToast.error(message, toastOptions);
        break;
      case "info":
        sonnerToast.info(message, toastOptions);
        break;
      case "warning":
        sonnerToast.warning(message, toastOptions);
        break;
      default:
        sonnerToast(message, toastOptions);
    }
  },

  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: Error) => string);
    },
    options?: ToastOptions
  ) => {
    return sonnerToast.promise(promise, {
      ...messages,
      ...defaultOptions,
      ...options,
      className: `${baseToastClass} ${options?.className || ""}`,
      style: {
        backgroundColor: "var(--toast-bg, #ffffff)",
        color: "var(--toast-color, #1a1a1a)",
        ...(options?.style || {}),
      },
    });
  },
};
