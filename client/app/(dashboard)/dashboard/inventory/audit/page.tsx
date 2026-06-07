"use client";

import { PERMISSIONS } from "@/config/roles";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { InventoryAuditView } from "@/features/inventory/components/inventory-audit-view";

export default function InventoryAuditPage() {
  return (
    <RoleGuard
      permissions={[PERMISSIONS.INVENTORY_MANAGE]}
      fallback={
        <p className="text-sm text-muted-foreground">
          You do not have permission to perform inventory audits.
        </p>
      }
    >
      <InventoryAuditView />
    </RoleGuard>
  );
}
