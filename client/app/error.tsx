"use client";

import { ErrorFallback } from "@/components/shared/error-fallback";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <ErrorFallback onRetry={reset} />
    </div>
  );
}
