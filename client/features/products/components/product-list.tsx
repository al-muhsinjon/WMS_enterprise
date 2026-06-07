"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { useProductsList } from "../hooks/use-products";
import type { ProductFilters } from "../types/product.types";
import { ProductFiltersBar } from "./product-filters";
import { ProductPaginationBar } from "./product-pagination";
import { ProductTable } from "./product-table";

const DEFAULT_FILTERS: ProductFilters = {
  page: 1,
  pageSize: 10,
};

export function ProductList() {
  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS);
  const { data, isLoading, isError, refetch, isFetching } =
    useProductsList(filters);

  if (isError) {
    return <ErrorFallback onRetry={() => void refetch()} />;
  }

  const products = data?.products ?? [];
  const pagination = data?.pagination;
  const hasActiveFilters = Boolean(
    filters.search || filters.categoryId || filters.minPrice || filters.maxPrice,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage product catalog, SKUs, images, and QR codes."
        actions={
          <RoleGuard permissions={[PERMISSIONS.PRODUCTS_MANAGE]}>
            <Button asChild data-tour="add-product-btn">
              <Link href={routes.productNew}>Add Product</Link>
            </Button>
          </RoleGuard>
        }
      />

      <ProductFiltersBar filters={filters} onChange={setFilters} />

      {!isLoading && products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasActiveFilters ? "No products found" : "No products yet"}
          description={
            hasActiveFilters
              ? "Try adjusting your search or filter criteria."
              : "Create your first product to start tracking inventory."
          }
          action={
            !hasActiveFilters ? (
              <RoleGuard permissions={[PERMISSIONS.PRODUCTS_MANAGE]}>
                <Button asChild>
                  <Link href={routes.productNew}>Add Product</Link>
                </Button>
              </RoleGuard>
            ) : undefined
          }
        />
      ) : (
        <>
          <ProductTable products={products} isLoading={isLoading || isFetching} />
          {pagination && pagination.total > 0 && (
            <ProductPaginationBar
              pagination={pagination}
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
