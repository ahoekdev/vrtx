"use client";

import { Toast } from "@/components/ui/toast";

import styles from "./toaster.module.css";

// Renders the toasts added with Toast.useToastManager().add(); the Toast.Provider in <Providers> holds them.
export default function Toaster() {
  const toastManager = Toast.useToastManager();
  return (
    <Toast.Portal>
      <Toast.Viewport className={styles.viewport}>
        {toastManager.toasts.map((toast) => (
          <Toast.Root key={toast.id} toast={toast} className={styles.toast}>
            <Toast.Description />
            <Toast.Close aria-label="Close">×</Toast.Close>
          </Toast.Root>
        ))}
      </Toast.Viewport>
    </Toast.Portal>
  );
}
