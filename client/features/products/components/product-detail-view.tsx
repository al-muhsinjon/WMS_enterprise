"use client";

import { ArrowLeft, Pencil, QrCode, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { resolveImageUrl } from "../api/products.api";
import { useProduct } from "../hooks/use-products";
import { DeleteProductDialog } from "./delete-product-dialog";
import { QrCodeDialog } from "./qr-code-dialog";

interface ProductDetailViewProps {
  productId: string;
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const { data: product, isLoading, isError, refetch } = useProduct(productId);
  const [qrOpen, setQrOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) return <PageSkeleton />;
  if (isError || !product) {
    return <ErrorFallback onRetry={() => void refetch()} />;
  }

  const imageUrl = resolveImageUrl(product.image);

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={`SKU: ${product.sku}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setQrOpen(true)}>
              <QrCode className="mr-2 h-4 w-4" />
              QR Code
            </Button>
            <RoleGuard permissions={[PERMISSIONS.PRODUCTS_MANAGE]}>
              <Button variant="outline" asChild>
                <Link href={routes.productEdit(product.id)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </Button>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </RoleGuard>
          </div>
        }
      />

      <Button variant="ghost" size="sm" asChild>
        <Link href={routes.products}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to products
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{product.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">SKU</p>
              <p className="font-mono font-medium">{product.sku}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="font-medium">${product.price.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Category</p>
              <Badge variant="secondary">
                {product.category?.name ?? "Uncategorized"}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="text-sm">
                {new Date(product.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="text-sm">
                {new Date(product.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product Image</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No image uploaded
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <QrCodeDialog
        product={product}
        open={qrOpen}
        onOpenChange={setQrOpen}
      />

      <DeleteProductDialog
        product={product}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  );
}
