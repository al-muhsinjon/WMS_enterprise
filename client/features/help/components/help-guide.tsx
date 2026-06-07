"use client";

import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  PlayCircle,
  Users,
  Warehouse,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { useOnboardingStore } from "@/stores/onboarding.store";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export function HelpGuide() {
  const startTour = useOnboardingStore((s) => s.startTour);

  return (
    <div className="space-y-10">
      <PageHeader
        title="Guide & Guidelines"
        description="Complete explanation of the WMS Enterprise system — every module, feature, and data flow."
        actions={
          <Button size="sm" onClick={() => startTour()}>
            <PlayCircle className="mr-2 h-4 w-4" />
            Restart Tutorial
          </Button>
        }
      />

      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5" />
            Main purpose of the application
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">WMS Enterprise</strong> is a
            warehouse management system (Warehouse Management System). It is
            designed to centrally manage company products, their warehouse
            quantities, and the full history of all stock movements.
          </p>
          <p>
            The system consists of a product catalog (Products), real-time stock
            (Inventory), an activity audit log (Transactions), warehouses
            (Warehouses), users (Users), and analytics (Dashboard).
          </p>
        </CardContent>
      </Card>

      <nav className="flex flex-wrap gap-2">
        {[
          ["#overview", "Modules"],
          ["#products-vs-inventory", "Product vs Quantity"],
          ["#inventory", "Inventory"],
          ["#transactions", "Transactions"],
          ["#stock-in", "Stock In"],
          ["#stock-out", "Stock Out"],
          ["#audit", "Audit"],
          ["#roles", "Roles"],
          ["#demo", "Demo"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted"
          >
            {label}
          </Link>
        ))}
      </nav>

      <Section id="overview" title="Modules and their roles">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              icon: LayoutDashboard,
              title: "Dashboard",
              desc: "Overall statistics, charts, low-stock products, and recent transactions.",
              href: routes.dashboard,
            },
            {
              icon: Package,
              title: "Products",
              desc: "Product CRUD, search, filters, pagination, QR codes, and image upload.",
              href: routes.products,
            },
            {
              icon: ArrowLeftRight,
              title: "Inventory",
              desc: "View stock, Stock In/Out, Transfer, Audit, and export.",
              href: routes.inventory,
            },
            {
              icon: ArrowLeftRight,
              title: "Transactions",
              desc: "Full history of all warehouse movements — recorded automatically.",
              href: routes.transactions,
            },
            {
              icon: Warehouse,
              title: "Warehouses",
              desc: "Warehouse location management (admin).",
              href: routes.warehouses,
            },
            {
              icon: Users,
              title: "Users",
              desc: "Manage user roles (admin only).",
              href: routes.users,
            },
          ].map(({ icon: Icon, title, desc, href }) => (
            <Link
              key={title}
              href={href}
              className="flex gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50"
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-foreground">{title}</p>
                <p className="mt-1">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      <Section
        id="products-vs-inventory"
        title="Why is there no quantity on Products?"
      >
        <p>
          <strong>Products</strong> is the product <em>catalog</em>: name, SKU,
          price, category, and image. It stores <strong>what</strong> a product
          is, not <strong>how many units are in the warehouse</strong>.
        </p>
        <p>
          <strong>Inventory</strong> is the <em>stock</em> module. Each row is:{" "}
          <strong>product + warehouse + quantity (unit count)</strong>. The same
          product can have different quantities in different warehouses.
        </p>
        <p>
          That is why quantity is not entered on the Products form — it is
          managed in the Inventory module via <strong>Stock In</strong>,{" "}
          <strong>Transfer</strong>, or <strong>Audit</strong>. When you create a
          new product, stock does not automatically become 0; the first Stock In
          creates the inventory record and increases the quantity.
        </p>
        <p>
          <strong>Example:</strong> &quot;Laptop&quot; is created in Products
          (price, SKU). Then Inventory → Stock In → Laptop + Main Warehouse + 50
          units → the table shows quantity = 50.
        </p>
      </Section>

      <Section id="inventory" title="Inventory page — how does it work?">
        <p>
          The <strong>Quantity</strong> column in the Inventory table is the{" "}
          <strong>current unit count</strong> (stock level) of that product in
          that warehouse. Data is stored in the{" "}
          <code className="rounded bg-muted px-1">inventory</code> table — one
          row per <strong>product + warehouse</strong> pair.
        </p>
        <p>
          The page refreshes automatically every 15 seconds (real-time).
          Filters: search (name/SKU), warehouse, and low stock.
        </p>
        <p>
          <strong>Managers</strong> and <strong>Admins</strong> perform stock
          operations via the buttons at the top or within each row.
        </p>
      </Section>

      <Section id="stock-in" title="Stock In — what data is created?">
        <div className="flex items-center gap-2">
          <ArrowDownToLine className="h-5 w-5 text-green-600" />
          <Badge>IN</Badge>
        </div>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Select Product, Warehouse, and Quantity.</li>
          <li>
            On submit, the API calls:{" "}
            <code className="rounded bg-muted px-1">POST /api/inventory/add</code>
          </li>
          <li>
            If no record exists for that product+warehouse — a new{" "}
            <code className="rounded bg-muted px-1">inventory</code> row is
            created (starting from quantity=0).
          </li>
          <li>
            The entered amount is <strong>added</strong> to{" "}
            <code className="rounded bg-muted px-1">quantity</code> (increment).
          </li>
          <li>
            A new row in{" "}
            <code className="rounded bg-muted px-1">inventory_transactions</code>
            : type=<strong>IN</strong>, quantity, userId, notes, and timestamp.
          </li>
          <li>The Inventory list and Transactions update automatically.</li>
        </ol>
        <p>
          <strong>Example:</strong> Laptop 0 units → Stock In 50 → Inventory 50,
          one IN record in Transactions.
        </p>
      </Section>

      <Section id="stock-out" title="Stock Out — what data is created?">
        <div className="flex items-center gap-2">
          <ArrowUpFromLine className="h-5 w-5 text-red-600" />
          <Badge variant="destructive">OUT</Badge>
        </div>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Select Product, Warehouse, and the quantity to remove.</li>
          <li>
            The system checks available stock — if insufficient, an{" "}
            <em>Insufficient stock</em> error is returned.
          </li>
          <li>
            API:{" "}
            <code className="rounded bg-muted px-1">POST /api/inventory/remove</code>
          </li>
          <li>
            The amount is <strong>subtracted</strong> from{" "}
            <code className="rounded bg-muted px-1">quantity</code> (decrement).
          </li>
          <li>
            Transaction record: type=<strong>OUT</strong>. Low-stock email alert
            if SMTP is configured.
          </li>
        </ol>
      </Section>

      <Section id="transfer" title="Transfer — warehouse to warehouse">
        <Badge variant="secondary">TRANSFER</Badge>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>Product, From Warehouse, To Warehouse, Quantity.</li>
          <li>The source warehouse must have sufficient stock.</li>
          <li>Source: quantity decreases; destination: quantity increases (or a new row is created).</li>
          <li>
            <strong>2</strong> TRANSFER transactions are created: one with an
            &quot;Out:&quot; prefix, one with an &quot;In:&quot; prefix.
          </li>
        </ol>
      </Section>

      <Section id="audit" title="Audit (stocktake) — how does it work?">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5" />
          <Badge variant="outline">ADJUSTMENT</Badge>
        </div>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Select Product and Warehouse — the system quantity is shown.</li>
          <li>Enter the physical count result (actual quantity).</li>
          <li>If there is a difference — inventory is set directly to the new value.</li>
          <li>
            Transaction: type=<strong>ADJUSTMENT</strong>, notes like &quot;Audit:
            30 → 25&quot;.
          </li>
          <li>If the difference is 0 — the system rejects the change.</li>
        </ol>
        <p>
          Audit page:{" "}
          <Link href={routes.inventoryAudit} className="text-primary underline">
            /dashboard/inventory/audit
          </Link>
        </p>
      </Section>

      <Section id="transactions" title="Transactions page — where does the data come from?">
        <p>
          The Transactions page <strong>does not accept manual data entry</strong>.
          It is an audit log (read-only history). Every Stock In, Stock Out,
          Transfer, or Audit automatically appears here.
        </p>
        <p>Each record includes:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Date/time</strong> — when the operation occurred
          </li>
          <li>
            <strong>Type</strong> — IN / OUT / TRANSFER / ADJUSTMENT
          </li>
          <li>
            <strong>Product</strong> — product name and SKU
          </li>
          <li>
            <strong>Warehouse</strong> — which warehouse
          </li>
          <li>
            <strong>Qty</strong> — movement quantity (always a positive number)
          </li>
          <li>
            <strong>User</strong> — who performed it
          </li>
          <li>
            <strong>Notes</strong> — comments (order number, audit reason, etc.)
          </li>
        </ul>
        <p>
          Filters: search, type, warehouse, date range. Export CSV — based on
          the current filter.
        </p>
      </Section>

      <Section id="roles" title="Roles and permissions">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2 pr-4">Role</th>
              <th className="py-2">Capabilities</th>
            </tr>
          </thead>
          <tbody className="text-muted-foreground">
            <tr className="border-b">
              <td className="py-2 pr-4 font-medium text-foreground">Admin</td>
              <td className="py-2">Everything + Users + Warehouses CRUD</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 pr-4 font-medium text-foreground">Manager</td>
              <td className="py-2">Products CRUD, Inventory management, view access</td>
            </tr>
            <tr>
              <td className="py-2 pr-4 font-medium text-foreground">User</td>
              <td className="py-2">View only (Dashboard, Products, Inventory, Transactions)</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section id="demo" title="Demo accounts">
        <p>All demo passwords: <strong className="text-foreground">Password123!</strong></p>
        <ul className="list-disc pl-5">
          <li>admin@wms.local — Administrator</li>
          <li>manager@wms.local — Warehouse Manager</li>
          <li>user@wms.local — Warehouse User</li>
        </ul>
        <p>
          Seed: <code className="rounded bg-muted px-1">npm run db:seed</code> (in
          the server folder)
        </p>
      </Section>
    </div>
  );
}
