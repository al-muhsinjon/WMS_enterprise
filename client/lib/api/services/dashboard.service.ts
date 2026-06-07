import type { DashboardData } from "@/features/dashboard/types/dashboard.types";
import { BaseService } from "./base.service";

export class DashboardService extends BaseService {
  getStats() {
    return this.get<DashboardData>("/api/dashboard/stats");
  }
}
