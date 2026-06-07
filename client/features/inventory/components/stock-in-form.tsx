"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInventoryMutations } from "../hooks/use-inventory";
import {
  stockInSchema,
  type StockInFormValues,
} from "../schemas/inventory.schema";
import { ProductSearchSelect } from "./product-search-select";
import { WarehouseSelect } from "./warehouse-select";

interface StockInFormProps {
  onSuccess?: () => void;
  defaultProductId?: string;
  defaultWarehouseId?: string;
}

export function StockInForm({
  onSuccess,
  defaultProductId,
  defaultWarehouseId,
}: StockInFormProps) {
  const { addStock } = useInventoryMutations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StockInFormValues>({
    resolver: zodResolver(stockInSchema),
    defaultValues: {
      productId: defaultProductId ?? "",
      warehouseId: defaultWarehouseId ?? "",
      quantity: 1,
      notes: "",
    },
  });

  const onSubmit = (values: StockInFormValues) => {
    addStock.mutate(values, {
      onSuccess: () => {
        reset();
        onSuccess?.();
      },
    });
  };

  const isPending = isSubmitting || addStock.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="productId"
        control={control}
        render={({ field }) => (
          <ProductSearchSelect
            id="stock-in-product"
            label="Product"
            value={field.value}
            onChange={(id) => field.onChange(id)}
            error={errors.productId?.message}
            disabled={isPending}
          />
        )}
      />

      <Controller
        name="warehouseId"
        control={control}
        render={({ field }) => (
          <WarehouseSelect
            id="stock-in-warehouse"
            label="Warehouse"
            value={field.value}
            onChange={field.onChange}
            error={errors.warehouseId?.message}
            disabled={isPending}
          />
        )}
      />

      <div className="space-y-2">
        <Label htmlFor="stock-in-quantity">Quantity</Label>
        <Input
          id="stock-in-quantity"
          type="number"
          min="1"
          step="1"
          {...register("quantity", { valueAsNumber: true })}
          disabled={isPending}
        />
        {errors.quantity && (
          <p className="text-xs text-destructive">{errors.quantity.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="stock-in-notes">Notes (optional)</Label>
        <Input
          id="stock-in-notes"
          placeholder="Purchase order, supplier, etc."
          {...register("notes")}
          disabled={isPending}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Processing..." : "Stock In"}
      </Button>
    </form>
  );
}
