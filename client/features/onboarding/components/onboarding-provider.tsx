"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { OnboardingTour } from "./onboarding-tour";

interface OnboardingProviderProps {
  children: ReactNode;
}

export function OnboardingProvider({ children }: OnboardingProviderProps) {
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { hasCompletedTour, startTour, isActive } = useOnboardingStore();

  useEffect(() => {
    if (
      isAuthenticated &&
      !hasCompletedTour &&
      !isActive &&
      pathname.startsWith("/dashboard")
    ) {
      const timer = setTimeout(() => startTour(), 800);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, hasCompletedTour, isActive, pathname, startTour]);

  return (
    <>
      {children}
      <OnboardingTour />
    </>
  );
}
