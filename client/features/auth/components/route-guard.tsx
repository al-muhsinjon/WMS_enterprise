"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { routes } from "@/config/routes";
import { useAuth } from "../hooks/use-auth";
import { useRbac } from "../hooks/use-rbac";

interface RouteGuardProps {
  children: ReactNode;
}

export function RouteGuard({ children }: RouteGuardProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { canAccessCurrentRoute } = useRbac();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(routes.login);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <PageSkeleton />;
  }

  if (!isAuthenticated) {
    return <PageSkeleton />;
  }

  if (!canAccessCurrentRoute()) {
    return (
      <ErrorFallback
        title="Access denied"
        message="You do not have permission to view this page."
        onRetry={() => router.push(routes.dashboard)}
      />
    );
  }

  return <>{children}</>;
}
