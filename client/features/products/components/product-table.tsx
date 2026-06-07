"use client";

import { Eye, Pencil, QrCode, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PERMISSIONS } from "@/config/roles";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { resolveImageUrl } from "../api/products.api";
import type { Product } from "../types/product.types";
import { DeleteProductDialog } from "./delete-product-dialog";
import { QrCodeDialog } from "./qr-code-dialog";

interface ProductTableProps {
  products: Product[];
  isLoading?: boolean;
}

export function ProductTable({ products, isLoading }: ProductTableProps) {
  const [qrProduct, setQrProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const imageUrl = resolveImageUrl(product.image);
              return (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-muted">
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                            N/A
                          </div>
                        )}
                      </div>
                      <span className="font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {product.sku}
                  </td>
                  <td className="px-4 py-3">
                    {product.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    ${product.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={routes.productDetail(product.id)}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setQrProduct(product)}
                      >
                        <QrCode className="h-4 w-4" />
                      </Button>
                      <RoleGuard permissions={[PERMISSIONS.PRODUCTS_MANAGE]}>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={routes.productEdit(product.id)}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteProduct(product)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </RoleGuard>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <QrCodeDialog
        product={qrProduct}
        open={Boolean(qrProduct)}
        onOpenChange={(open) => !open && setQrProduct(null)}
      />

      <DeleteProductDialog
        product={deleteProduct}
        open={Boolean(deleteProduct)}
        onOpenChange={(open) => !open && setDeleteProduct(null)}
      />
    </>
  );
}
