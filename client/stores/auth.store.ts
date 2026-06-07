import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Permission, UserRole } from "@/config/roles";
import type { AuthUser } from "@/features/auth/types/auth.types";
import {
  hasPermission,
  hasRole,
  normalizeRole,
} from "@/lib/auth/rbac";
import { destroySession, establishSession } from "@/lib/auth/session";
import {
  getAccessToken,
  getRefreshToken,
  setRoleCookie,
  type TokenPair,
} from "@/lib/auth/token";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  role: UserRole;
  setSession: (user: AuthUser, tokens: TokenPair) => void;
  updateUser: (user: AuthUser) => void;
  clearSession: () => void;
  hasPermission: (permission: Permission) => boolean;
  hasRole: (roles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      role: "user",

      setSession: (user, tokens) => {
        establishSession(user, tokens);
        const role = normalizeRole(user.roleName);
        set({
          user: { ...user, roleName: role },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          isAuthenticated: true,
          role,
        });
      },

      updateUser: (user) => {
        const role = normalizeRole(user.roleName);
        setRoleCookie(role);
        set({
          user: { ...user, roleName: role },
          role,
        });
      },

      clearSession: () => {
        destroySession();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          role: "user",
        });
      },

      hasPermission: (permission) => {
        return hasPermission(get().role, permission);
      },

      hasRole: (roles) => {
        return hasRole(get().role, roles);
      },
    }),
    {
      name: "wms-auth",
      partialize: (state) => ({
        user: state.user,
        role: state.role,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        const accessToken = getAccessToken();
        const refreshToken = getRefreshToken();

        if (accessToken && refreshToken && state.user) {
          state.accessToken = accessToken;
          state.refreshToken = refreshToken;
          state.isAuthenticated = true;
          state.role = normalizeRole(state.user.roleName);
        }
      },
    },
  ),
);

export type { AuthUser };
