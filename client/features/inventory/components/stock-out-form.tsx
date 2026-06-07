"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInventoryMutations } from "../hooks/use-inventory";
import {
  stockOutSchema,
  type StockOutFormValues,
} from "../schemas/inventory.schema";
import type { InventoryItem } from "../types/inventory.types";
import { ProductSearchSelect } from "./product-search-select";
import { WarehouseSelect } from "./warehouse-select";

interface StockOutFormProps {
  onSuccess?: () => void;
  inventoryItem?: InventoryItem;
}

export function StockOutForm({ onSuccess, inventoryItem }: StockOutFormProps) {
  const { removeStock } = useInventoryMutations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StockOutFormValues>({
    resolver: zodResolver(stockOutSchema),
    defaultValues: {
      productId: inventoryItem?.productId ?? "",
      warehouseId: inventoryItem?.warehouseId ?? "",
      quantity: 1,
      notes: "",
    },
  });

  const onSubmit = (values: StockOutFormValues) => {
    removeStock.mutate(values, {
      onSuccess: () => {
        reset();
        onSuccess?.();
      },
    });
  };

  const isPending = isSubmitting || removeStock.isPending;
  const availableQty = inventoryItem?.quantity;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="productId"
        control={control}
        render={({ field }) => (
          <ProductSearchSelect
            id="stock-out-product"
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
            id="stock-out-warehouse"
            label="Warehouse"
            value={field.value}
            onChange={field.onChange}
            error={errors.warehouseId?.message}
            disabled={isPending || Boolean(inventoryItem)}
          />
        )}
      />

      {availableQty !== undefined && (
        <p className="text-sm text-muted-foreground">
          Available stock: <span className="font-medium">{availableQty}</span>
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="stock-out-quantity">Quantity</Label>
        <Input
          id="stock-out-quantity"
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
        <Label htmlFor="stock-out-notes">Notes (optional)</Label>
        <Input
          id="stock-out-notes"
          placeholder="Order reference, reason, etc."
          {...register("notes")}
          disabled={isPending}
        />
      </div>

      <Button type="submit" variant="destructive" className="w-full" disabled={isPending}>
        {isPending ? "Processing..." : "Stock Out"}
      </Button>
    </form>
  );
}
