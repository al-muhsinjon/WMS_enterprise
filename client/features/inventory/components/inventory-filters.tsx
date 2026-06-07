"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";
import type { InventoryFilters } from "../types/inventory.types";

interface InventoryFiltersBarProps {
  filters: InventoryFilters;
  onChange: (filters: InventoryFilters) => void;
}

export function InventoryFiltersBar({
  filters,
  onChange,
}: InventoryFiltersBarProps) {
  const { data: warehouses, isLoading } = useWarehouses();

  const update = (patch: Partial<InventoryFilters>) => {
    onChange({ ...filters, ...patch, page: 1 });
  };

  const hasActiveFilters = Boolean(
    filters.search || filters.warehouseId || filters.lowStock,
  );

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="space-y-2 xl:col-span-2">
          <Label htmlFor="inventory-search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="inventory-search"
              placeholder="Search by product name or SKU..."
              className="pl-9"
              value={filters.search ?? ""}
              onChange={(e) => update({ search: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="inventory-warehouse">Warehouse</Label>
          {isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              id="inventory-warehouse"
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
          <Label htmlFor="inventory-low-stock">Stock status</Label>
          <Select
            id="inventory-low-stock"
            value={filters.lowStock ? "low" : ""}
            onChange={(e) =>
              update({ lowStock: e.target.value === "low" ? true : undefined })
            }
          >
            <option value="">All stock levels</option>
            <option value="low">Low stock only</option>
          </Select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-end md:col-span-2 xl:col-span-4">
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
