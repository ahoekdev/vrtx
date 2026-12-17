"use client";

import { QueryClientProvider } from "@tanstack/react-query";

import Toaster from "@/components/toaster";
import { Toast } from "@/components/ui/toast";
import { getQueryClient } from "@/lib/api/get-query-client";

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Toast.Provider>
        {children}
        <Toaster />
      </Toast.Provider>
    </QueryClientProvider>
  );
}
