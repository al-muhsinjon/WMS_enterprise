"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { productsApi } from "@/features/products/api/products.api";
import type { Product } from "@/features/products/types/product.types";

interface ProductSearchSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (productId: string, product?: Product) => void;
  error?: string;
  disabled?: boolean;
  initialProduct?: { id: string; name: string; sku: string };
}

export function ProductSearchSelect({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  initialProduct,
}: ProductSearchSelectProps) {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const { data } = await productsApi.list({
          search: search || undefined,
          page: 1,
          pageSize: 20,
        });
        setProducts(data.products);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const selectedProduct =
    products.find((p) => p.id === value) ??
    (initialProduct && initialProduct.id === value ? initialProduct : undefined);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products by name or SKU..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          disabled={disabled}
        />
      </div>
      {isLoading ? (
        <Skeleton className="h-10 w-full" />
      ) : (
        <Select
          id={id}
          value={value}
          onChange={(e) => {
            const product = products.find((p) => p.id === e.target.value);
            onChange(e.target.value, product);
          }}
          disabled={disabled}
        >
          <option value="">Select product</option>
          {selectedProduct &&
            !products.some((p) => p.id === selectedProduct.id) && (
              <option value={selectedProduct.id}>
                {selectedProduct.name} ({selectedProduct.sku})
              </option>
            )}
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} ({product.sku})
            </option>
          ))}
        </Select>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
