"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";
import type { TransactionFilters } from "../types/inventory.types";

interface TransactionFiltersBarProps {
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
}

export function TransactionFiltersBar({
  filters,
  onChange,
}: TransactionFiltersBarProps) {
  const { data: warehouses, isLoading } = useWarehouses();

  const update = (patch: Partial<TransactionFilters>) => {
    onChange({ ...filters, ...patch, page: 1 });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.warehouseId ||
      filters.type ||
      filters.dateFrom ||
      filters.dateTo,
  );

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-2 xl:col-span-2">
          <Label htmlFor="tx-search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="tx-search"
              placeholder="Search product, user, or notes..."
              className="pl-9"
              value={filters.search ?? ""}
              onChange={(e) => update({ search: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-type">Type</Label>
          <Select
            id="tx-type"
            value={filters.type ?? ""}
            onChange={(e) =>
              update({
                type: (e.target.value || undefined) as TransactionFilters["type"],
              })
            }
          >
            <option value="">All types</option>
            <option value="IN">IN</option>
            <option value="OUT">OUT</option>
            <option value="TRANSFER">TRANSFER</option>
            <option value="ADJUSTMENT">ADJUSTMENT</option>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-warehouse">Warehouse</Label>
          {isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              id="tx-warehouse"
              value={filters.warehouseId ?? ""}
              onChange={(e) =>
                update({ warehouseId: e.target.value || undefined })
              }
            >
              <option value="">All warehouses</option>
              {warehouses?.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </Select>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-date-from">From date</Label>
          <Input
            id="tx-date-from"
            type="date"
            value={filters.dateFrom ?? ""}
            onChange={(e) => update({ dateFrom: e.target.value || undefined })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tx-date-to">To date</Label>
          <Input
            id="tx-date-to"
            type="date"
            value={filters.dateTo ?? ""}
            onChange={(e) => update({ dateTo: e.target.value || undefined })}
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-end md:col-span-2 xl:col-span-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onChange({ page: 1, pageSize: filters.pageSize ?? 10 })
              }
            >
              <X className="mr-2 h-4 w-4" />
              Clear filters
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
