import { api } from "@/lib/api";

export const dashboardApi = {
  getStats: () => api.dashboard.getStats(),
};
