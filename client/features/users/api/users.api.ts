import { api } from "@/lib/api";

export const usersApi = {
  getAll: () => api.users.getAll(),
  getRoles: () => api.users.getRoles(),
  updateRole: (userId: string, roleName: string) =>
    api.users.updateRole(userId, roleName),
};
