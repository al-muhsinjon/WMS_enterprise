"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryKeys } from "@/config/query-keys";
import { parseApiError } from "@/lib/api/api-error";
import type { WarehousePayload } from "@/lib/api/services/warehouses.service";
import { warehousesApi } from "../api/warehouses.api";

export function useWarehouses(includeInactive = false) {
  return useQuery({
    queryKey: includeInactive ? queryKeys.warehouses.manage : queryKeys.warehouses.all,
    queryFn: async () => {
      const { data } = await warehousesApi.getAll(includeInactive);
      return data.warehouses;
    },
    staleTime: 5 * 60_000,
  });
}

export function useWarehouseMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["warehouses"] });
  };

  const create = useMutation({
    mutationFn: (payload: WarehousePayload) => warehousesApi.create(payload),
    onSuccess: () => {
      toast.success("Warehouse created");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<WarehousePayload>;
    }) => warehousesApi.update(id, payload),
    onSuccess: () => {
      toast.success("Warehouse updated");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => warehousesApi.remove(id),
    onSuccess: () => {
      toast.success("Warehouse deleted");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  return { create, update, remove };
}
