"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryKeys } from "@/config/query-keys";
import { parseApiError } from "@/lib/api/api-error";
import { usersApi } from "../api/users.api";

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: async () => {
      const { data } = await usersApi.getAll();
      return data.users;
    },
  });
}

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.users.roles,
    queryFn: async () => {
      const { data } = await usersApi.getRoles();
      return data.roles;
    },
    staleTime: 5 * 60_000,
  });
}

export function useUserMutations() {
  const queryClient = useQueryClient();

  const updateRole = useMutation({
    mutationFn: ({ userId, roleName }: { userId: string; roleName: string }) =>
      usersApi.updateRole(userId, roleName),
    onSuccess: () => {
      toast.success("User role updated");
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });

  return { updateRole };
}
