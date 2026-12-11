"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  // One client per browser session; staleTime stops an immediate refetch of server-rendered initialData.
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } }));

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
