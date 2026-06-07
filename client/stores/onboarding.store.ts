import { create } from "zustand";
import { persist } from "zustand/middleware";

interface OnboardingState {
  hasCompletedTour: boolean;
  isActive: boolean;
  currentStep: number;
  startTour: () => void;
  nextStep: (totalSteps: number) => void;
  prevStep: () => void;
  skipTour: () => void;
  completeTour: () => void;
  goToStep: (step: number) => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasCompletedTour: false,
      isActive: false,
      currentStep: 0,

      startTour: () => set({ isActive: true, currentStep: 0 }),

      nextStep: (totalSteps) =>
        set((state) => {
          const next = state.currentStep + 1;
          if (next >= totalSteps) {
            return { isActive: false, hasCompletedTour: true, currentStep: 0 };
          }
          return { currentStep: next };
        }),

      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(0, state.currentStep - 1),
        })),

      skipTour: () =>
        set({ isActive: false, hasCompletedTour: true, currentStep: 0 }),

      completeTour: () =>
        set({ isActive: false, hasCompletedTour: true, currentStep: 0 }),

      goToStep: (step) => set({ currentStep: step }),
    }),
    {
      name: "wms-onboarding",
      partialize: (state) => ({
        hasCompletedTour: state.hasCompletedTour,
      }),
    },
  ),
);
