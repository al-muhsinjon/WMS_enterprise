import { ArrowLeftRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardTransaction } from "../types/dashboard.types";

interface RecentTransactionsProps {
  transactions: DashboardTransaction[];
}

const typeVariant: Record<
  DashboardTransaction["type"],
  "success" | "destructive" | "secondary" | "warning"
> = {
  IN: "success",
  OUT: "destructive",
  ADJUSTMENT: "warning",
  TRANSFER: "secondary",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5 text-muted-foreground" />
          <CardTitle>Recent Transactions</CardTitle>
        </div>
        <CardDescription>Latest inventory movements across warehouses</CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-lg border border-dashed bg-muted/30 text-sm text-muted-foreground">
            No transactions recorded yet.
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{tx.product.name}</p>
                    <Badge variant={typeVariant[tx.type]}>{tx.type}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {tx.warehouse.name} · {tx.user.firstName} {tx.user.lastName}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4 sm:text-right">
                  <p className="text-lg font-semibold">×{tx.quantity}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(tx.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
