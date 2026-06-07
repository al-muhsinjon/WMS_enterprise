import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { LowStockProduct } from "../types/dashboard.types";

interface LowStockTableProps {
  items: LowStockProduct[];
  threshold: number;
}

export function LowStockTable({ items, threshold }: LowStockTableProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <CardTitle>Low Stock Products</CardTitle>
        </div>
        <CardDescription>
          Products at or below {threshold} units
        </CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-lg border border-dashed bg-muted/30 text-sm text-muted-foreground">
            All products are above the low stock threshold.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Product</th>
                  <th className="pb-3 pr-4 font-medium">SKU</th>
                  <th className="pb-3 pr-4 font-medium">Warehouse</th>
                  <th className="pb-3 font-medium text-right">Qty</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">{item.product.name}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {item.product.sku}
                    </td>
                    <td className="py-3 pr-4">{item.warehouse.name}</td>
                    <td className="py-3 text-right">
                      <Badge variant="warning">{item.quantity}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
