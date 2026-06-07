import { PageSkeleton } from "@/components/shared/page-skeleton";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <PageSkeleton />
    </div>
  );
}
