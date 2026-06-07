"use client";

import {
  AlertTriangle,
  Boxes,
  Package,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { useDashboard } from "../hooks/use-dashboard";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { InventoryGrowthChart } from "./inventory-growth-chart";
import { LowStockTable } from "./low-stock-table";
import { RecentTransactions } from "./recent-transactions";
import { StatCard } from "./stat-card";
import { StockMovementChart } from "./stock-movement-chart";
import { WarehouseDistributionChart } from "./warehouse-distribution-chart";

export function DashboardView() {
  const { data, isLoading, isError, refetch, isFetching } = useDashboard();

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !data) {
    return (
      <ErrorFallback
        title="Failed to load dashboard"
        message="Unable to fetch warehouse statistics. Please try again."
        onRetry={() => void refetch()}
      />
    );
  }

  const { stats, lowStockProducts, recentTransactions, charts } = data;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Real-time overview of warehouse operations, stock health, and activity."
        actions={
          isFetching ? (
            <span className="text-xs text-muted-foreground">Refreshing...</span>
          ) : null
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Products"
          value={stats.totalProducts.toLocaleString()}
          icon={Package}
        />
        <StatCard
          label="Total Warehouses"
          value={stats.totalWarehouses.toLocaleString()}
          icon={Warehouse}
        />
        <StatCard
          label="Total Inventory"
          value={stats.totalInventory.toLocaleString()}
          icon={Boxes}
          trend={`${stats.inventoryRecords} SKU locations`}
        />
        <StatCard
          label="Low Stock Products"
          value={stats.lowStockCount.toLocaleString()}
          icon={AlertTriangle}
          variant={stats.lowStockCount > 0 ? "warning" : "default"}
          trend={`Threshold: ≤${stats.lowStockThreshold} units`}
        />
        <StatCard
          label="Recent Activity"
          value={recentTransactions.length}
          icon={TrendingUp}
          trend="Last 8 transactions"
          variant="success"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <InventoryGrowthChart data={charts.inventoryGrowth} />
        <StockMovementChart data={charts.stockMovement} />
      </div>

      <WarehouseDistributionChart data={charts.warehouseDistribution} />

      <div className="grid gap-4 xl:grid-cols-2">
        <LowStockTable
          items={lowStockProducts}
          threshold={stats.lowStockThreshold}
        />
        <RecentTransactions transactions={recentTransactions} />
      </div>
    </div>
  );
}
