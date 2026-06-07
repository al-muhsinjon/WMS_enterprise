"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { AuditStockForm } from "./audit-stock-form";

export function InventoryAuditView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Audit"
        description="Perform cycle counts and reconcile physical stock with system records."
      />

      <Button variant="ghost" size="sm" asChild>
        <Link href={routes.inventory}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to inventory
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Stock Reconciliation</CardTitle>
          </CardHeader>
          <CardContent>
            <AuditStockForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Audit Guidelines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Select a product and warehouse, then enter the physically counted
              quantity.
            </p>
            <p>
              The system compares your count against the recorded quantity and
              creates an ADJUSTMENT transaction for any variance.
            </p>
            <p>
              All audits are logged with user, timestamp, and before/after
              quantities in the transaction history.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
