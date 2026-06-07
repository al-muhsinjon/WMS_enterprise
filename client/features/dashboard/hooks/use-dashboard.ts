"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/config/query-keys";
import { dashboardApi } from "../api/dashboard.api";

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: async () => {
      const { data } = await dashboardApi.getStats();
      return data;
    },
    refetchInterval: 60_000,
  });
}
