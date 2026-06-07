"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useProductMutations } from "../hooks/use-products";
import type { Product } from "../types/product.types";

interface DeleteProductDialogProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteProductDialog({
  product,
  open,
  onOpenChange,
}: DeleteProductDialogProps) {
  const { remove } = useProductMutations();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete product"
      description={
        <>
          Are you sure you want to delete{" "}
          <span className="font-medium text-foreground">{product?.name}</span>?
          This action cannot be undone.
        </>
      }
      confirmLabel="Delete"
      cancelLabel="Cancel"
      loading={remove.isPending}
      onConfirm={() => {
        if (product) {
          remove.mutate(product.id, {
            onSuccess: () => onOpenChange(false),
          });
        }
      }}
    />
  );
}
