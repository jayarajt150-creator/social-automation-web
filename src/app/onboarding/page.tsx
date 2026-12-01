import { Suspense } from "react";
import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { CardSkeleton } from "@/components/shared/loading-skeleton";

export const metadata: Metadata = {
  title: "Onboarding",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12"><CardSkeleton /></div>}>
      <OnboardingWizard />
    </Suspense>
  );
}
