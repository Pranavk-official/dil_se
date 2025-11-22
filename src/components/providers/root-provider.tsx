"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider as JotaiProvider } from "jotai";
import { useState } from "react";
import { Toaster } from "sonner"; 

export default function RootProvider({ children }: { children: React.ReactNode }) {
  // Ensure QueryClient is created once per browser session
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <JotaiProvider>
        {children}
        <Toaster position="top-center" richColors />
      </JotaiProvider>
    </QueryClientProvider>
  );
}
