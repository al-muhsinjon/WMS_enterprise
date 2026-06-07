"use client";

import { Badge } from "@/components/ui/badge";
import type { TransactionType } from "../types/inventory.types";

const variants: Record<
  TransactionType,
  "default" | "secondary" | "destructive" | "outline"
> = {
  IN: "default",
  OUT: "destructive",
  TRANSFER: "secondary",
  ADJUSTMENT: "outline",
};

export function TransactionTypeBadge({ type }: { type: TransactionType }) {
  return <Badge variant={variants[type]}>{type}</Badge>;
}
