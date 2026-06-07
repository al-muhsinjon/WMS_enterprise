"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useCategories } from "../hooks/use-categories";
import type { ProductFilters } from "../types/product.types";

interface ProductFiltersBarProps {
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
}

export function ProductFiltersBar({
  filters,
  onChange,
}: ProductFiltersBarProps) {
  const { data: categories } = useCategories();

  const update = (patch: Partial<ProductFilters>) => {
    onChange({ ...filters, ...patch, page: 1 });
  };

  const hasActiveFilters = Boolean(
    filters.search || filters.categoryId || filters.minPrice || filters.maxPrice,
  );

  return (
    <Card>
      <CardContent className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-2 xl:col-span-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by name or SKU..."
              className="pl-9"
              value={filters.search ?? ""}
              onChange={(e) => update({ search: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="categoryId">Category</Label>
          <Select
            id="categoryId"
            value={filters.categoryId ?? ""}
            onChange={(e) => update({ categoryId: e.target.value || undefined })}
          >
            <option value="">All categories</option>
            {categories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="minPrice">Min Price</Label>
          <Input
            id="minPrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="0"
            value={filters.minPrice ?? ""}
            onChange={(e) => update({ minPrice: e.target.value || undefined })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxPrice">Max Price</Label>
          <Input
            id="maxPrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="1000"
            value={filters.maxPrice ?? ""}
            onChange={(e) => update({ maxPrice: e.target.value || undefined })}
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
