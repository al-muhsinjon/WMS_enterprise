"use client";

import { Skeleton } from "@/components/ui/skeleton";
import type { InventoryTransaction } from "../types/inventory.types";
import { TransactionTypeBadge } from "./transaction-type-badge";

interface TransactionTableProps {
  transactions: InventoryTransaction[];
  isLoading?: boolean;
}

export function TransactionTable({
  transactions,
  isLoading,
}: TransactionTableProps) {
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
    <div className="overflow-x-auto rounded-xl border bg-card">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b bg-muted/50">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">Warehouse</th>
            <th className="px-4 py-3 font-medium">Qty</th>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Notes</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id} className="border-b last:border-0">
              <td className="px-4 py-3 text-muted-foreground">
                {new Date(tx.createdAt).toLocaleString()}
              </td>
              <td className="px-4 py-3">
                <TransactionTypeBadge type={tx.type} />
              </td>
              <td className="px-4 py-3">
                <div>
                  <p className="font-medium">{tx.product.name}</p>
                  <p className="text-xs text-muted-foreground">{tx.product.sku}</p>
                </div>
              </td>
              <td className="px-4 py-3">{tx.warehouse.name}</td>
              <td className="px-4 py-3 font-medium">{tx.quantity}</td>
              <td className="px-4 py-3">
                <div>
                  <p className="text-sm">
                    {tx.user.firstName} {tx.user.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tx.user.email}
                  </p>
                </div>
              </td>
              <td className="max-w-[200px] truncate px-4 py-3 text-muted-foreground">
                {tx.notes ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
