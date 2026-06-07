"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import { queryKeys } from "@/config/query-keys";
import { routes } from "@/config/routes";
import { parseApiError } from "@/lib/api/api-error";
import { useAuthStore } from "@/stores/auth.store";
import { authApi } from "../api/auth.api";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from "../types/auth.types";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    role,
    setSession,
    updateUser,
    clearSession,
    hasPermission,
    hasRole,
  } = useAuthStore();

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      const { data } = await authApi.me();
      return data.user;
    },
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    if (meQuery.data) {
      updateUser(meQuery.data);
    }
  }, [meQuery.data, updateUser]);

  useEffect(() => {
    if (isAuthenticated && !meQuery.isLoading && meQuery.isError) {
      clearSession();
      queryClient.clear();
      router.push(routes.login);
    }
  }, [
    isAuthenticated,
    meQuery.isLoading,
    meQuery.isError,
    clearSession,
    queryClient,
    router,
  ]);

  const handleAuthSuccess = useCallback(
    (data: {
      user: Parameters<typeof setSession>[0];
      accessToken: string;
      refreshToken: string;
    }) => {
      setSession(data.user, {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      queryClient.setQueryData(queryKeys.auth.me, data.user);

      const redirect =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;
      router.push(redirect ?? routes.dashboard);
    },
    [queryClient, router, setSession],
  );

  const loginMutation = useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const { data } = await authApi.login(payload);
      return data;
    },
    onSuccess: (data) => {
      toast.success("Welcome back!");
      handleAuthSuccess(data);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const { data } = await authApi.register(payload);
      return data;
    },
    onSuccess: (data) => {
      toast.success("Account created successfully");
      handleAuthSuccess(data);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (payload: ForgotPasswordPayload) => {
      const { data } = await authApi.forgotPassword(payload);
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message, { duration: 6000 });
      if (data.devHint) {
        toast(data.devHint, { duration: 8000, icon: "ℹ️" });
      }
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (payload: ResetPasswordPayload) => {
      const { data } = await authApi.resetPassword(payload);
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      router.push(routes.login);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed with client-side logout even if server call fails
    }
    clearSession();
    queryClient.clear();
    router.push(routes.login);
  }, [clearSession, queryClient, router]);

  return {
    user: meQuery.data ?? user,
    role,
    isAuthenticated,
    isLoading: meQuery.isLoading,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isSendingResetEmail: forgotPasswordMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
    logout,
    hasPermission,
    hasRole,
  };
}
