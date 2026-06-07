import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <div className="rounded-full bg-destructive/10 p-4">
        <ShieldAlert className="h-10 w-10 text-destructive" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Your role does not have permission to access this resource. Contact an
          administrator if you believe this is a mistake.
        </p>
      </div>
      <Button asChild>
        <Link href={routes.dashboard}>Back to dashboard</Link>
      </Button>
    </div>
  );
}
