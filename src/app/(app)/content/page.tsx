import { Suspense } from "react";
import type { Metadata } from "next";
import { ContentView } from "@/components/content/content-view";
import { TableSkeleton } from "@/components/shared/loading-skeleton";

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <ContentView />
    </Suspense>
  );
}
