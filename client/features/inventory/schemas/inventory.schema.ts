import { z } from "zod";

export const stockInSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  warehouseId: z.string().min(1, "Warehouse is required"),
  quantity: z
    .number({ message: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),
  notes: z.string().optional(),
});

export const stockOutSchema = stockInSchema;

export const transferStockSchema = z
  .object({
    productId: z.string().min(1, "Product is required"),
    fromWarehouseId: z.string().min(1, "Source warehouse is required"),
    toWarehouseId: z.string().min(1, "Destination warehouse is required"),
    quantity: z
      .number({ message: "Quantity must be a number" })
      .int("Quantity must be a whole number")
      .positive("Quantity must be greater than 0"),
    notes: z.string().optional(),
  })
  .refine((data) => data.fromWarehouseId !== data.toWarehouseId, {
    message: "Source and destination warehouses must be different",
    path: ["toWarehouseId"],
  });

export const auditStockSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  warehouseId: z.string().min(1, "Warehouse is required"),
  actualQuantity: z
    .number({ message: "Actual quantity must be a number" })
    .int("Actual quantity must be a whole number")
    .min(0, "Actual quantity cannot be negative"),
  notes: z.string().optional(),
});

export type StockInFormValues = z.infer<typeof stockInSchema>;
export type StockOutFormValues = z.infer<typeof stockOutSchema>;
export type TransferStockFormValues = z.infer<typeof transferStockSchema>;
export type AuditStockFormValues = z.infer<typeof auditStockSchema>;
