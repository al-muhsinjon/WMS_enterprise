"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductQrCode } from "../hooks/use-products";
import type { Product } from "../types/product.types";

interface QrCodeDialogProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QrCodeDialog({
  product,
  open,
  onOpenChange,
}: QrCodeDialogProps) {
  const { data, isLoading, isError } = useProductQrCode(
    product?.id ?? "",
    open && Boolean(product),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="text-center">
        <DialogHeader>
          <DialogTitle>Product QR Code</DialogTitle>
          <DialogDescription>
            {product ? `${product.name} · ${product.sku}` : "Scan to identify product SKU"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-4">
          {isLoading && <Skeleton className="h-64 w-64" />}
          {isError && (
            <p className="text-sm text-destructive">Failed to load QR code.</p>
          )}
          {data?.qrCode && (
            <Image
              src={data.qrCode}
              alt={`QR code for ${data.sku}`}
              width={256}
              height={256}
              unoptimized
              className="rounded-lg border"
            />
          )}
          {data?.sku && (
            <p className="font-mono text-sm text-muted-foreground">{data.sku}</p>
          )}
        </div>

        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}
