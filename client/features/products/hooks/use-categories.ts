"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/config/query-keys";
import { categoriesApi } from "../api/categories.api";

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: async () => {
      const { data } = await categoriesApi.getAll();
      return data.categories;
    },
    staleTime: 5 * 60_000,
  });
}
