"use client";

import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  ClipboardCheck,
} from "lucide-react";
import { useState } from "react";
import { PERMISSIONS } from "@/config/roles";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleGuard } from "@/features/auth/components/role-guard";
import type { InventoryItem } from "../types/inventory.types";
import {
  StockActionDialog,
  type StockActionType,
} from "./stock-action-dialog";

interface InventoryTableProps {
  items: InventoryItem[];
  isLoading?: boolean;
  lowStockThreshold?: number;
}

export function InventoryTable({
  items,
  isLoading,
  lowStockThreshold = 10,
}: InventoryTableProps) {
  const [action, setAction] = useState<StockActionType | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | undefined>();

  const openAction = (type: StockActionType, item?: InventoryItem) => {
    setAction(type);
    setSelectedItem(item);
  };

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
              <th className="px-4 py-3 font-medium">Warehouse</th>
              <th className="px-4 py-3 font-medium">Quantity</th>
              <th className="px-4 py-3 font-medium">Last Updated</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isLowStock = item.quantity <= lowStockThreshold;
              return (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{item.product.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {item.product.sku}
                  </td>
                  <td className="px-4 py-3">{item.warehouse.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        isLowStock ? "font-semibold text-destructive" : ""
                      }
                    >
                      {item.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(item.updatedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <RoleGuard permissions={[PERMISSIONS.INVENTORY_MANAGE]}>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Stock In"
                          onClick={() => openAction("in", item)}
                        >
                          <ArrowDownToLine className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Stock Out"
                          onClick={() => openAction("out", item)}
                        >
                          <ArrowUpFromLine className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Transfer"
                          onClick={() => openAction("transfer", item)}
                        >
                          <ArrowLeftRight className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Audit"
                          onClick={() => openAction("audit", item)}
                        >
                          <ClipboardCheck className="h-4 w-4" />
                        </Button>
                      </div>
                    </RoleGuard>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <StockActionDialog
        action={action}
        inventoryItem={selectedItem}
        open={Boolean(action)}
        onOpenChange={(open) => {
          if (!open) {
            setAction(null);
            setSelectedItem(undefined);
          }
        }}
      />
    </>
  );
}
