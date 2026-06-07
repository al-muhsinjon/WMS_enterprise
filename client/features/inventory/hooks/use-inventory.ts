"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryKeys } from "@/config/query-keys";
import { downloadBlob } from "@/lib/export/download-blob";
import { parseApiError } from "@/lib/api/api-error";
import { inventoryApi } from "../api/inventory.api";
import type {
  AuditPayload,
  InventoryFilters,
  StockPayload,
  TransactionFilters,
  TransferPayload,
} from "../types/inventory.types";

const REALTIME_INTERVAL = 15_000;

export function useInventoryList(filters: InventoryFilters) {
  return useQuery({
    queryKey: queryKeys.inventory.list(filters),
    queryFn: async () => {
      const { data } = await inventoryApi.list(filters);
      return data;
    },
    placeholderData: (previous) => previous,
    refetchInterval: REALTIME_INTERVAL,
    refetchOnWindowFocus: true,
  });
}

export function useInventoryTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: queryKeys.inventory.transactionsList(filters),
    queryFn: async () => {
      const { data } = await inventoryApi.getTransactions(filters);
      return data;
    },
    placeholderData: (previous) => previous,
    refetchInterval: REALTIME_INTERVAL,
    refetchOnWindowFocus: true,
  });
}

export function useInventoryMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["inventory"] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
  };

  const addStock = useMutation({
    mutationFn: (payload: StockPayload) => inventoryApi.addStock(payload),
    onSuccess: () => {
      toast.success("Stock added successfully");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const removeStock = useMutation({
    mutationFn: (payload: StockPayload) => inventoryApi.removeStock(payload),
    onSuccess: () => {
      toast.success("Stock removed successfully");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const transferStock = useMutation({
    mutationFn: (payload: TransferPayload) =>
      inventoryApi.transferStock(payload),
    onSuccess: () => {
      toast.success("Stock transferred successfully");
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const auditStock = useMutation({
    mutationFn: (payload: AuditPayload) => inventoryApi.auditStock(payload),
    onSuccess: (response) => {
      const { adjustment, previousQuantity, actualQuantity } = response.data;
      toast.success(
        `Audit complete: ${previousQuantity} → ${actualQuantity} (${adjustment > 0 ? "+" : ""}${adjustment})`,
      );
      invalidate();
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const exportInventory = useMutation({
    mutationFn: (filters: InventoryFilters) =>
      inventoryApi.exportInventory(filters),
    onSuccess: (response) => {
      downloadBlob(response.data as Blob, "inventory-export.csv");
      toast.success("Inventory exported");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const exportTransactions = useMutation({
    mutationFn: (filters: TransactionFilters) =>
      inventoryApi.exportTransactions(filters),
    onSuccess: (response) => {
      downloadBlob(response.data as Blob, "transactions-export.csv");
      toast.success("Transactions exported");
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  return {
    addStock,
    removeStock,
    transferStock,
    auditStock,
    exportInventory,
    exportTransactions,
  };
}
