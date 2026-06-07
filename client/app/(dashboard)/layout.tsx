import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { RouteGuard } from "@/features/auth/components/route-guard";
import { OnboardingProvider } from "@/features/onboarding/components/onboarding-provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard>
      <OnboardingProvider>
        <div className="flex min-h-screen bg-muted/20">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader />
            <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </OnboardingProvider>
    </RouteGuard>
  );
}
