import { LoadingSpinner } from "./loading-spinner";

export function PageSkeleton() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}
