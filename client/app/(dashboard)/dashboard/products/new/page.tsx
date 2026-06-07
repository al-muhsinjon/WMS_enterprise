"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { ProductForm } from "@/features/products/components/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="New Product"
        description="Add a new product to the warehouse catalog."
      />

      <Button variant="ghost" size="sm" asChild>
        <Link href={routes.products}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to products
        </Link>
      </Button>

      <RoleGuard
        permissions={[PERMISSIONS.PRODUCTS_MANAGE]}
        fallback={
          <p className="text-sm text-muted-foreground">
            You do not have permission to create products.
          </p>
        }
      >
        <ProductForm mode="create" />
      </RoleGuard>
    </div>
  );
}
