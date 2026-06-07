"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { use } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { ProductForm } from "@/features/products/components/product-form";
import { useProduct } from "@/features/products/hooks/use-products";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const { id } = use(params);
  const { data: product, isLoading, isError, refetch } = useProduct(id);

  if (isLoading) return <PageSkeleton />;
  if (isError || !product) {
    return <ErrorFallback onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Product"
        description={`Update details for ${product.name}`}
      />

      <Button variant="ghost" size="sm" asChild>
        <Link href={routes.productDetail(id)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to product
        </Link>
      </Button>

      <RoleGuard
        permissions={[PERMISSIONS.PRODUCTS_MANAGE]}
        fallback={
          <p className="text-sm text-muted-foreground">
            You do not have permission to edit products.
          </p>
        }
      >
        <ProductForm mode="edit" product={product} />
      </RoleGuard>
    </div>
  );
}
