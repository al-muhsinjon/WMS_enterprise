"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { env } from "@/config/env";
import { createQueryClient } from "@/lib/api/query-client";
import { ApiSessionProvider } from "./api-session.provider";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ApiSessionProvider>{children}</ApiSessionProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: "text-sm",
        }}
      />
      {env.isDev && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
