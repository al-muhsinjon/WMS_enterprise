"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInventoryMutations } from "../hooks/use-inventory";
import {
  transferStockSchema,
  type TransferStockFormValues,
} from "../schemas/inventory.schema";
import type { InventoryItem } from "../types/inventory.types";
import { ProductSearchSelect } from "./product-search-select";
import { WarehouseSelect } from "./warehouse-select";

interface TransferStockFormProps {
  onSuccess?: () => void;
  inventoryItem?: InventoryItem;
}

export function TransferStockForm({
  onSuccess,
  inventoryItem,
}: TransferStockFormProps) {
  const { transferStock } = useInventoryMutations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TransferStockFormValues>({
    resolver: zodResolver(transferStockSchema),
    defaultValues: {
      productId: inventoryItem?.productId ?? "",
      fromWarehouseId: inventoryItem?.warehouseId ?? "",
      toWarehouseId: "",
      quantity: 1,
      notes: "",
    },
  });

  const fromWarehouseId = watch("fromWarehouseId");

  const onSubmit = (values: TransferStockFormValues) => {
    transferStock.mutate(values, {
      onSuccess: () => {
        reset();
        onSuccess?.();
      },
    });
  };

  const isPending = isSubmitting || transferStock.isPending;
  const availableQty =
    inventoryItem?.warehouseId === fromWarehouseId
      ? inventoryItem.quantity
      : undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="productId"
        control={control}
        render={({ field }) => (
          <ProductSearchSelect
            id="transfer-product"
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
        name="fromWarehouseId"
        control={control}
        render={({ field }) => (
          <WarehouseSelect
            id="transfer-from"
            label="From Warehouse"
            value={field.value}
            onChange={field.onChange}
            error={errors.fromWarehouseId?.message}
            disabled={isPending || Boolean(inventoryItem)}
          />
        )}
      />

      <Controller
        name="toWarehouseId"
        control={control}
        render={({ field }) => (
          <WarehouseSelect
            id="transfer-to"
            label="To Warehouse"
            value={field.value}
            onChange={field.onChange}
            error={errors.toWarehouseId?.message}
            disabled={isPending}
            excludeId={fromWarehouseId}
          />
        )}
      />

      {availableQty !== undefined && (
        <p className="text-sm text-muted-foreground">
          Available at source: <span className="font-medium">{availableQty}</span>
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="transfer-quantity">Quantity</Label>
        <Input
          id="transfer-quantity"
          type="number"
          min="1"
          max={availableQty}
          step="1"
          {...register("quantity", { valueAsNumber: true })}
          disabled={isPending}
        />
        {errors.quantity && (
          <p className="text-xs text-destructive">{errors.quantity.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="transfer-notes">Notes (optional)</Label>
        <Input
          id="transfer-notes"
          placeholder="Transfer reason or reference"
          {...register("notes")}
          disabled={isPending}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Processing..." : "Transfer Stock"}
      </Button>
    </form>
  );
}
