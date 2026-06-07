"use client";

import { Pencil, Plus, Trash2, Warehouse } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PERMISSIONS } from "@/config/roles";
import { RoleGuard } from "@/features/auth/components/role-guard";
import type { Warehouse as WarehouseType } from "@/features/inventory/types/inventory.types";
import { useWarehouses } from "../hooks/use-warehouses";
import { DeleteWarehouseDialog } from "./delete-warehouse-dialog";
import { WarehouseFormDialog } from "./warehouse-form-dialog";

export function WarehouseList() {
  const { data: warehouses, isLoading, isError, refetch } = useWarehouses(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseType | null>(null);
  const [deleteWarehouse, setDeleteWarehouse] = useState<WarehouseType | null>(
    null,
  );

  if (isError) return <ErrorFallback onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouses"
        description="Manage warehouse locations and operational status."
        actions={
          <RoleGuard permissions={[PERMISSIONS.WAREHOUSES_MANAGE]}>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Warehouse
            </Button>
          </RoleGuard>
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : !warehouses?.length ? (
        <EmptyState
          icon={Warehouse}
          title="No warehouses"
          description="Create your first warehouse location."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {warehouses.map((wh) => (
                <tr key={wh.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{wh.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {[wh.address, wh.city, wh.country].filter(Boolean).join(", ") ||
                      "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={wh.isActive ? "success" : "secondary"}>
                      {wh.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RoleGuard permissions={[PERMISSIONS.WAREHOUSES_MANAGE]}>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditing(wh);
                            setFormOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteWarehouse(wh)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </RoleGuard>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <WarehouseFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        warehouse={editing}
      />

      <DeleteWarehouseDialog
        warehouse={deleteWarehouse}
        open={Boolean(deleteWarehouse)}
        onOpenChange={(open) => !open && setDeleteWarehouse(null)}
      />
    </div>
  );
}
