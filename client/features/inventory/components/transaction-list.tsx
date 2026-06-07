"use client";

import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { InfoPanel } from "@/components/shared/info-panel";
import { ExportButton } from "@/components/shared/export-button";
import { routes } from "@/config/routes";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorFallback } from "@/components/shared/error-fallback";
import {
  useInventoryMutations,
  useInventoryTransactions,
} from "../hooks/use-inventory";
import type { TransactionFilters } from "../types/inventory.types";
import { TransactionFiltersBar } from "./transaction-filters";
import { TransactionTable } from "./transaction-table";

const DEFAULT_FILTERS: TransactionFilters = {
  page: 1,
  pageSize: 10,
};

export function TransactionList() {
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const { data, isLoading, isError, refetch, isFetching } =
    useInventoryTransactions(filters);
  const { exportTransactions } = useInventoryMutations();

  if (isError) {
    return <ErrorFallback onRetry={() => void refetch()} />;
  }

  const transactions = data?.transactions ?? [];
  const pagination = data?.pagination;
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.warehouseId ||
      filters.type ||
      filters.dateFrom ||
      filters.dateTo,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transaction History"
        description="Full audit trail of all stock movements and adjustments."
        actions={
          <ExportButton
            onExport={async () => {
              await exportTransactions.mutateAsync(filters);
            }}
          />
        }
      />

      <InfoPanel
        title="Where does Transactions data come from?"
        defaultOpen
      >
        <p>
          This page <strong>does not accept manual data entry</strong> — it is an
          audit log. Every Stock In, Stock Out, Transfer, or Audit from the
          Inventory page automatically appears here.
        </p>
        <p className="mt-2">
          Each row: date, type (IN/OUT/TRANSFER/ADJUSTMENT), product,
          warehouse, quantity, who performed it, and notes. Filters and CSV export
          are available.
        </p>
        <p className="mt-2">
          Full explanation:{" "}
          <Link href={routes.help} className="text-primary underline">
            Help → Transactions
          </Link>
        </p>
      </InfoPanel>

      <div data-tour="transactions-filters">
        <TransactionFiltersBar filters={filters} onChange={setFilters} />
      </div>

      {!isLoading && transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={
            hasActiveFilters ? "No transactions found" : "No transactions yet"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search or filter criteria."
              : "Stock movements will appear here once inventory actions are performed."
          }
        />
      ) : (
        <>
          <TransactionTable
            transactions={transactions}
            isLoading={isLoading || isFetching}
          />
          {pagination && pagination.total > 0 && (
            <PaginationBar
              pagination={pagination}
              label="transactions"
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
              onPageSizeChange={(pageSize) =>
                setFilters((prev) => ({ ...prev, pageSize, page: 1 }))
              }
            />
          )}
        </>
      )}
    </div>
  );
}
