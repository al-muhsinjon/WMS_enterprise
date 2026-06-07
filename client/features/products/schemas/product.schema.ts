import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  sku: z.string().trim().min(2, "SKU is required"),
  price: z
    .number({ message: "Price must be a number" })
    .min(0, "Price must be 0 or greater"),
  categoryId: z.string().min(1, "Category is required"),
  image: z.string().optional().nullable(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
