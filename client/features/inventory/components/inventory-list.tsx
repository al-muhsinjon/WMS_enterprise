"use client";

import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Boxes,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { InfoPanel } from "@/components/shared/info-panel";
import { ExportButton } from "@/components/shared/export-button";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import {
  useInventoryList,
  useInventoryMutations,
} from "../hooks/use-inventory";
import type { InventoryFilters } from "../types/inventory.types";
import { InventoryFiltersBar } from "./inventory-filters";
import { InventoryTable } from "./inventory-table";
import {
  StockActionDialog,
  type StockActionType,
} from "./stock-action-dialog";

const DEFAULT_FILTERS: InventoryFilters = {
  page: 1,
  pageSize: 10,
};

export function InventoryList() {
  const [filters, setFilters] = useState<InventoryFilters>(DEFAULT_FILTERS);
  const [globalAction, setGlobalAction] = useState<StockActionType | null>(null);
  const { data, isLoading, isError, refetch, isFetching } =
    useInventoryList(filters);
  const { exportInventory } = useInventoryMutations();

  if (isError) {
    return <ErrorFallback onRetry={() => void refetch()} />;
  }

  const items = data?.inventory ?? [];
  const pagination = data?.pagination;
  const hasActiveFilters = Boolean(
    filters.search || filters.warehouseId || filters.lowStock,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Monitor stock levels, perform movements, and track real-time updates."
        actions={
          <div className="flex flex-wrap gap-2">
            <ExportButton
              onExport={async () => {
                await exportInventory.mutateAsync(filters);
              }}
            />
            <RoleGuard permissions={[PERMISSIONS.INVENTORY_MANAGE]}>
              <Button variant="outline" size="sm" asChild data-tour="audit-btn">
                <Link href={routes.inventoryAudit}>
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  Audit
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-tour="stock-in-btn"
                onClick={() => setGlobalAction("in")}
              >
                <ArrowDownToLine className="mr-2 h-4 w-4" />
                Stock In
              </Button>
              <Button
                variant="outline"
                size="sm"
                data-tour="stock-out-btn"
                onClick={() => setGlobalAction("out")}
              >
                <ArrowUpFromLine className="mr-2 h-4 w-4" />
                Stock Out
              </Button>
              <Button
                size="sm"
                data-tour="transfer-btn"
                onClick={() => setGlobalAction("transfer")}
              >
                <ArrowLeftRight className="mr-2 h-4 w-4" />
                Transfer
              </Button>
            </RoleGuard>
          </div>
        }
      />

      <InfoPanel title="How does Inventory work? (Stock In, Out, Transfer, Audit)" defaultOpen>
        <p>
          <strong>Stock In</strong> — receiving products into the warehouse. Inventory
          quantity increases and an <em>IN</em> record is created in Transactions.
        </p>
        <p className="mt-2">
          <strong>Stock Out</strong> — removal. Sufficient stock is required.
          Inventory decreases and an <em>OUT</em> transaction is recorded.
        </p>
        <p className="mt-2">
          <strong>Transfer</strong> — from one warehouse to another. 2{" "}
          <em>TRANSFER</em> records (Out and In).
        </p>
        <p className="mt-2">
          <strong>Audit</strong> — physical count vs system. If there is a difference, an{" "}
          <em>ADJUSTMENT</em> transaction is created. Details:{" "}
          <Link href={routes.help} className="text-primary underline">
            Help → Audit
          </Link>
        </p>
      </InfoPanel>

      <InventoryFiltersBar filters={filters} onChange={setFilters} />

      {!isLoading && items.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title={hasActiveFilters ? "No inventory found" : "No inventory records"}
          description={
            hasActiveFilters
              ? "Try adjusting your search or filter criteria."
              : "Add stock to products to start tracking inventory."
          }
          action={
            !hasActiveFilters ? (
              <RoleGuard permissions={[PERMISSIONS.INVENTORY_MANAGE]}>
                <Button onClick={() => setGlobalAction("in")}>
                  Stock In
                </Button>
              </RoleGuard>
            ) : undefined
          }
        />
      ) : (
        <>
          <InventoryTable
            items={items}
            isLoading={isLoading || isFetching}
          />
          {pagination && pagination.total > 0 && (
            <PaginationBar
              pagination={pagination}
              label="records"
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={(pageSize) =>
                setFilters((prev) => ({ ...prev, pageSize, page: 1 }))
              }
            />
          )}
        </>
      )}

      <StockActionDialog
        action={globalAction}
        open={Boolean(globalAction)}
        onOpenChange={(open) => !open && setGlobalAction(null)}
      />
    </div>
  );
}
