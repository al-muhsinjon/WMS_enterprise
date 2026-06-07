import type { ReactNode } from "react";
import { Boxes } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-foreground/10 p-2">
            <Boxes className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold">WMS Enterprise</span>
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl font-bold leading-tight">
            Warehouse operations, simplified.
          </h2>
          <p className="max-w-md text-sm text-primary-foreground/80">
            Manage products, inventory, warehouses, and transactions from a
            single enterprise dashboard with role-based access control.
          </p>
        </div>

        <p className="text-xs text-primary-foreground/60">
          Secure JWT authentication · Role-based permissions
        </p>
      </div>

      <div className="flex items-center justify-center bg-muted/30 p-4 sm:p-8">
        {children}
      </div>
    </div>
  );
}
