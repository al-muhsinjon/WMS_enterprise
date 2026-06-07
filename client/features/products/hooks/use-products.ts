"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { queryKeys } from "@/config/query-keys";
import { routes } from "@/config/routes";
import { parseApiError } from "@/lib/api/api-error";
import { productsApi } from "../api/products.api";
import type { ProductFilters, ProductPayload } from "../types/product.types";

export function useProductsList(filters: ProductFilters) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: async () => {
      const { data } = await productsApi.list(filters);
      return data;
    },
    placeholderData: (previous) => previous,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: async () => {
      const { data } = await productsApi.getById(id);
      return data.product;
    },
    enabled: Boolean(id),
  });
}

export function useProductQrCode(id: string, enabled = false) {
  return useQuery({
    queryKey: queryKeys.products.qrCode(id),
    queryFn: async () => {
      const { data } = await productsApi.getQrCode(id);
      return data;
    },
    enabled: Boolean(id) && enabled,
  });
}

export function useProductMutations() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const invalidateLists = () =>
    queryClient.invalidateQueries({ queryKey: ["products", "list"] });

  const uploadImage = useMutation({
    mutationFn: (file: File) => productsApi.uploadImage(file),
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const create = useMutation({
    mutationFn: (payload: ProductPayload) => productsApi.create(payload),
    onSuccess: (response) => {
      toast.success("Product created");
      void invalidateLists();
      router.push(routes.productDetail(response.data.product.id));
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ProductPayload> }) =>
      productsApi.update(id, payload),
    onSuccess: (_, { id }) => {
      toast.success("Product updated");
      void invalidateLists();
      void queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(id),
      });
      router.push(routes.productDetail(id));
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      toast.success("Product deleted");
      void invalidateLists();
      router.push(routes.products);
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  return { create, update, remove, uploadImage };
}
