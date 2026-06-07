import { api } from "@/lib/api";

export const categoriesApi = {
  getAll: () => api.categories.getAll(),
};
