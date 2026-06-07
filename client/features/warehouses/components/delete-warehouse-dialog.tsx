"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { Warehouse } from "@/features/inventory/types/inventory.types";
import { useWarehouseMutations } from "../hooks/use-warehouses";

interface DeleteWarehouseDialogProps {
  warehouse: Warehouse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteWarehouseDialog({
  warehouse,
  open,
  onOpenChange,
}: DeleteWarehouseDialogProps) {
  const { remove } = useWarehouseMutations();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Delete warehouse"
      description={
        <>
          Are you sure you want to delete{" "}
          <span className="font-medium text-foreground">{warehouse?.name}</span>?
          This action cannot be undone. Warehouses with active inventory cannot
          be deleted.
        </>
      }
      confirmLabel="Delete"
      cancelLabel="Cancel"
      loading={remove.isPending}
      onConfirm={() => {
        if (warehouse) {
          remove.mutate(warehouse.id, {
            onSuccess: () => onOpenChange(false),
          });
        }
      }}
    />
  );
}
