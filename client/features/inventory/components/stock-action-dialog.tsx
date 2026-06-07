"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { InventoryItem } from "../types/inventory.types";
import { AuditStockForm } from "./audit-stock-form";
import { StockInForm } from "./stock-in-form";
import { StockOutForm } from "./stock-out-form";
import { TransferStockForm } from "./transfer-stock-form";

export type StockActionType = "in" | "out" | "transfer" | "audit";

interface StockActionDialogProps {
  action: StockActionType | null;
  inventoryItem?: InventoryItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const titles: Record<StockActionType, string> = {
  in: "Stock In",
  out: "Stock Out",
  transfer: "Transfer Stock",
  audit: "Inventory Audit",
};

const descriptions: Record<StockActionType, string> = {
  in: "Add stock to a warehouse location.",
  out: "Remove stock from a warehouse location.",
  transfer: "Move stock between warehouse locations.",
  audit: "Reconcile physical count with system quantity.",
};

export function StockActionDialog({
  action,
  inventoryItem,
  open,
  onOpenChange,
}: StockActionDialogProps) {
  if (!action) return null;

  const handleSuccess = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{titles[action]}</DialogTitle>
          <DialogDescription>{descriptions[action]}</DialogDescription>
        </DialogHeader>

        {action === "in" && (
          <StockInForm
            onSuccess={handleSuccess}
            defaultProductId={inventoryItem?.productId}
            defaultWarehouseId={inventoryItem?.warehouseId}
          />
        )}
        {action === "out" && (
          <StockOutForm onSuccess={handleSuccess} inventoryItem={inventoryItem} />
        )}
        {action === "transfer" && (
          <TransferStockForm
            onSuccess={handleSuccess}
            inventoryItem={inventoryItem}
          />
        )}
        {action === "audit" && (
          <AuditStockForm
            onSuccess={handleSuccess}
            inventoryItem={inventoryItem}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
