"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { ONBOARDING_STEPS, type OnboardingStep } from "../onboarding-steps";

const PADDING = 10;
const HIGHLIGHT_CLASS = "wms-tour-highlight";

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function getTooltipStyle(
  rect: SpotlightRect,
  placement: OnboardingStep["placement"],
): CSSProperties {
  const gap = 16;
  const tooltipWidth = 380;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (placement === "center" || placement === "bottom") {
    const top = Math.min(rect.top + rect.height + gap, vh - 220);
    const left = Math.max(
      16,
      Math.min(rect.left + rect.width / 2 - tooltipWidth / 2, vw - tooltipWidth - 16),
    );
    return { top, left, width: tooltipWidth };
  }

  if (placement === "right") {
    let left = rect.left + rect.width + gap;
    if (left + tooltipWidth > vw - 16) {
      left = Math.max(16, rect.left - tooltipWidth - gap);
    }
    const top = Math.max(16, Math.min(rect.top, vh - 240));
    return { top, left, width: tooltipWidth };
  }

  if (placement === "left") {
    const left = Math.max(16, rect.left - tooltipWidth - gap);
    const top = Math.max(16, Math.min(rect.top, vh - 240));
    return { top, left, width: tooltipWidth };
  }

  // top
  const top = Math.max(16, rect.top - gap - 200);
  const left = Math.max(
    16,
    Math.min(rect.left + rect.width / 2 - tooltipWidth / 2, vw - tooltipWidth - 16),
  );
  return { top, left, width: tooltipWidth };
}

export function OnboardingTour() {
  const router = useRouter();
  const pathname = usePathname();
  const { isActive, currentStep, nextStep, prevStep, skipTour, completeTour } =
    useOnboardingStore();
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [ready, setReady] = useState(false);

  const step = ONBOARDING_STEPS[currentStep];
  const total = ONBOARDING_STEPS.length;
  const isCenter = !step?.target || step.placement === "center";

  const updateRect = useCallback(() => {
    if (!step?.target) {
      setRect(null);
      setReady(true);
      return;
    }

    const el = document.querySelector(step.target) as HTMLElement | null;
    if (!el) {
      setRect(null);
      setReady(false);
      return;
    }

    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });

    const measure = () => {
      const box = el.getBoundingClientRect();
      setRect({
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
      });
      setReady(true);
    };

    window.setTimeout(measure, 320);
  }, [step]);

  useLayoutEffect(() => {
    document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((node) => {
      node.classList.remove(HIGHLIGHT_CLASS);
    });

    if (!isActive || !step?.target) return;

    const el = document.querySelector(step.target) as HTMLElement | null;
    if (!el) return;

    el.classList.add(HIGHLIGHT_CLASS);
    return () => {
      el.classList.remove(HIGHLIGHT_CLASS);
    };
  }, [isActive, step]);

  useEffect(() => {
    if (!isActive || !step) return;

    setReady(false);

    if (step.route && pathname !== step.route) {
      router.push(step.route);
      return;
    }

    const timer = window.setTimeout(updateRect, step.route ? 500 : 100);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [isActive, step, pathname, router, updateRect]);

  useEffect(() => {
    if (!isActive) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isActive]);

  if (!isActive || !step) return null;

  const handleNext = () => {
    if (currentStep >= total - 1) {
      completeTour();
    } else {
      nextStep(total);
    }
  };

  const spotlight = rect
    ? {
        top: rect.top - PADDING,
        left: rect.left - PADDING,
        width: rect.width + PADDING * 2,
        height: rect.height + PADDING * 2,
      }
    : null;

  const tooltipStyle =
    !isCenter && spotlight && typeof window !== "undefined"
      ? getTooltipStyle(spotlight, step.placement)
      : undefined;

  return (
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal="true">
      {/* SVG mask spotlight — only highlighted area stays bright */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden
      >
        <defs>
          <mask id="wms-tour-mask">
            <rect width="100%" height="100%" fill="white" />
            {spotlight && !isCenter && (
              <rect
                x={spotlight.left}
                y={spotlight.top}
                width={spotlight.width}
                height={spotlight.height}
                rx="12"
                ry="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.82)"
          mask="url(#wms-tour-mask)"
        />
      </svg>

      {/* Click blocker */}
      <div
        className="absolute inset-0 z-[201] cursor-default bg-transparent"
        aria-hidden
      />

      {/* Spotlight ring on target */}
      {spotlight && !isCenter && ready && (
        <div
          className="pointer-events-none absolute z-[202] rounded-xl border-4 border-primary shadow-[0_0_0_6px_rgba(var(--primary-rgb,59,130,246),0.35),0_0_32px_rgba(59,130,246,0.45)] animate-pulse"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
          }}
        />
      )}

      {/* Tooltip card */}
      <div
        className={cn(
          "absolute z-[203] rounded-xl border-2 border-primary bg-card p-6 shadow-2xl",
          isCenter && "left-1/2 top-1/2 w-[min(100%,28rem)] -translate-x-1/2 -translate-y-1/2",
          !ready && !isCenter && "opacity-0",
        )}
        style={isCenter ? undefined : tooltipStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">
            Step {currentStep + 1} / {total}
          </p>
          <div className="flex gap-1">
            {ONBOARDING_STEPS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-4 rounded-full transition-colors",
                  i === currentStep ? "bg-primary" : "bg-muted",
                )}
              />
            ))}
          </div>
        </div>

        <h3 className="text-xl font-bold text-foreground">{step.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {step.description}
        </p>

        {!ready && !isCenter && (
          <p className="mt-2 text-xs text-amber-600">
            Loading element...
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-2 border-t pt-4">
          <Button variant="ghost" size="sm" onClick={skipTour}>
            Skip
          </Button>
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button variant="outline" size="sm" onClick={prevStep}>
                Back
              </Button>
            )}
            <Button size="sm" onClick={handleNext} disabled={!ready && !isCenter}>
              {currentStep >= total - 1 ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
