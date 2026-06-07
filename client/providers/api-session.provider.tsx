"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { registerSessionExpiredHandler } from "@/lib/api/auth/token-refresh.service";
import { useAuthStore } from "@/stores/auth.store";

interface ApiSessionProviderProps {
  children: ReactNode;
}

export function ApiSessionProvider({ children }: ApiSessionProviderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      clearSession();
      queryClient.clear();
      router.push(routes.login);
    });
  }, [clearSession, queryClient, router]);

  return <>{children}</>;
}
