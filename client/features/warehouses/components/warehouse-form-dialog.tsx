"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Warehouse } from "@/features/inventory/types/inventory.types";
import { useWarehouseMutations } from "../hooks/use-warehouses";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  address: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  isActive: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface WarehouseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouse?: Warehouse | null;
}

export function WarehouseFormDialog({
  open,
  onOpenChange,
  warehouse,
}: WarehouseFormDialogProps) {
  const { create, update } = useWarehouseMutations();
  const isEdit = Boolean(warehouse);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      address: "",
      city: "",
      country: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: warehouse?.name ?? "",
        address: warehouse?.address ?? "",
        city: warehouse?.city ?? "",
        country: warehouse?.country ?? "",
        isActive: warehouse?.isActive ?? true,
      });
    }
  }, [open, warehouse, reset]);

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name,
      address: values.address || null,
      city: values.city || null,
      country: values.country || null,
      isActive: values.isActive,
    };

    if (isEdit && warehouse) {
      update.mutate(
        { id: warehouse.id, payload },
        { onSuccess: () => onOpenChange(false) },
      );
      return;
    }

    create.mutate(payload, { onSuccess: () => onOpenChange(false) });
  };

  const isPending = isSubmitting || create.isPending || update.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Warehouse" : "Add Warehouse"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update warehouse location details."
              : "Create a new warehouse location."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wh-name">Name</Label>
            <Input id="wh-name" {...register("name")} disabled={isPending} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="wh-address">Address</Label>
            <Input id="wh-address" {...register("address")} disabled={isPending} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="wh-city">City</Label>
              <Input id="wh-city" {...register("city")} disabled={isPending} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wh-country">Country</Label>
              <Input id="wh-country" {...register("country")} disabled={isPending} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("isActive")} disabled={isPending} />
            Active warehouse
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEdit ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
