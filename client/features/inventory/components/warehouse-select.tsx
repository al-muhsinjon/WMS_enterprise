"use client";

import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";

interface WarehouseSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  excludeId?: string;
}

export function WarehouseSelect({
  id,
  label,
  value,
  onChange,
  error,
  disabled,
  placeholder = "Select warehouse",
  excludeId,
}: WarehouseSelectProps) {
  const { data: warehouses, isLoading } = useWarehouses();

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {isLoading ? (
        <Skeleton className="h-10 w-full" />
      ) : (
        <Select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          <option value="">{placeholder}</option>
          {warehouses
            ?.filter((w) => w.id !== excludeId)
            .map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
        </Select>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
