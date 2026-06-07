"use client";

import { ImageIcon, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveImageUrl } from "../api/products.api";

interface ImageUploadProps {
  value?: string | null;
  onChange: (value: string | null) => void;
  onUpload: (file: File) => Promise<string>;
  disabled?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  onUpload,
  disabled,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const imageUrl = preview ?? resolveImageUrl(value);

  const handleFile = async (file: File) => {
    setIsUploading(true);
    try {
      const localPreview = URL.createObjectURL(file);
      setPreview(localPreview);
      const uploadedUrl = await onUpload(file);
      onChange(uploadedUrl);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "relative flex min-h-[180px] items-center justify-center overflow-hidden rounded-xl border border-dashed bg-muted/30",
          disabled && "opacity-60",
        )}
      >
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt="Product preview"
              fill
              className="object-cover"
              unoptimized
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute right-3 top-3 z-10"
              disabled={disabled || isUploading}
              onClick={() => {
                setPreview(null);
                onChange(null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-muted-foreground">
            <ImageIcon className="h-10 w-10" />
            <p className="text-sm">Upload a product image (max 5MB)</p>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="mr-2 h-4 w-4" />
        {isUploading ? "Uploading..." : "Choose Image"}
      </Button>
    </div>
  );
}
