"use client";

import { Toaster } from "sonner";
import { ReactNode } from "react";

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  return (
    <>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--background)",
            color: "var(--foreground)",
            border: "1px solid var(--border)",
          },
          className: "sonner-toast",
          duration: 5000,
        }}
        theme="system" // Automatically uses dark/light based on system preference
        closeButton
        richColors
      />
    </>
  );
}
