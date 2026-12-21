"use client";

import { useEffect } from "react";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application boundary error:", error);
  }, [error]);

  return (
    <EditorialContainer as="main" className="flex min-h-[70vh] flex-col justify-center py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-danger">RUNTIME // ERROR</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-text-primary">
        Something went wrong.
      </h1>
      <p className="mt-4 max-w-md text-sm text-text-secondary">
        An unexpected error occurred while rendering this view.
      </p>
      <div className="mt-8">
        <Button variant="secondary" onClick={reset}>
          Try Again
        </Button>
      </div>
    </EditorialContainer>
  );
}