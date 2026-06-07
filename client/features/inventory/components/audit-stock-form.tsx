"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInventoryList, useInventoryMutations } from "../hooks/use-inventory";
import {
  auditStockSchema,
  type AuditStockFormValues,
} from "../schemas/inventory.schema";
import type { InventoryItem } from "../types/inventory.types";
import { ProductSearchSelect } from "./product-search-select";
import { WarehouseSelect } from "./warehouse-select";

interface AuditStockFormProps {
  onSuccess?: () => void;
  inventoryItem?: InventoryItem;
}

export function AuditStockForm({ onSuccess, inventoryItem }: AuditStockFormProps) {
  const { auditStock } = useInventoryMutations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AuditStockFormValues>({
    resolver: zodResolver(auditStockSchema),
    defaultValues: {
      productId: inventoryItem?.productId ?? "",
      warehouseId: inventoryItem?.warehouseId ?? "",
      actualQuantity: inventoryItem?.quantity ?? 0,
      notes: "",
    },
  });

  const productId = watch("productId");
  const warehouseId = watch("warehouseId");

  const { data: inventoryData } = useInventoryList({
    productId: productId || undefined,
    warehouseId: warehouseId || undefined,
    page: 1,
    pageSize: 1,
  });

  const currentItem = inventoryData?.inventory[0];
  const systemQuantity = currentItem?.quantity ?? inventoryItem?.quantity ?? 0;

  const onSubmit = (values: AuditStockFormValues) => {
    auditStock.mutate(values, {
      onSuccess: () => {
        reset();
        onSuccess?.();
      },
    });
  };

  const isPending = isSubmitting || auditStock.isPending;
  const actualQuantity = watch("actualQuantity");
  const variance =
    typeof actualQuantity === "number" && !Number.isNaN(actualQuantity)
      ? actualQuantity - systemQuantity
      : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="productId"
        control={control}
        render={({ field }) => (
          <ProductSearchSelect
            id="audit-product"
            label="Product"
            value={field.value}
            onChange={(id) => field.onChange(id)}
            error={errors.productId?.message}
            disabled={isPending || Boolean(inventoryItem)}
            initialProduct={inventoryItem?.product}
          />
        )}
      />

      <Controller
        name="warehouseId"
        control={control}
        render={({ field }) => (
          <WarehouseSelect
            id="audit-warehouse"
            label="Warehouse"
            value={field.value}
            onChange={field.onChange}
            error={errors.warehouseId?.message}
            disabled={isPending || Boolean(inventoryItem)}
          />
        )}
      />

      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-sm text-muted-foreground">System quantity</p>
        <p className="text-2xl font-semibold">{systemQuantity}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="audit-actual">Actual counted quantity</Label>
        <Input
          id="audit-actual"
          type="number"
          min="0"
          step="1"
          {...register("actualQuantity", { valueAsNumber: true })}
          disabled={isPending}
        />
        {errors.actualQuantity && (
          <p className="text-xs text-destructive">
            {errors.actualQuantity.message}
          </p>
        )}
        {variance !== null && variance !== 0 && (
          <p
            className={
              variance > 0
                ? "text-xs text-green-600"
                : "text-xs text-destructive"
            }
          >
            Variance: {variance > 0 ? "+" : ""}
            {variance}
          </p>
        )}
        {variance === 0 && productId && warehouseId && (
          <p className="text-xs text-muted-foreground">
            Count matches system — no adjustment needed
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="audit-notes">Audit notes (optional)</Label>
        <Input
          id="audit-notes"
          placeholder="Cycle count reference, findings, etc."
          {...register("notes")}
          disabled={isPending}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isPending || variance === 0}
      >
        {isPending ? "Processing..." : "Submit Audit Adjustment"}
      </Button>
    </form>
  );
}
