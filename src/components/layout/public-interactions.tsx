"use client";

import dynamic from "next/dynamic";
import { CommandPalette } from "@/components/navigation/command-palette";
import { ScrollProgress } from "@/components/navigation/scroll-progress";

const DeferredCustomCursor = dynamic(
  () =>
    import("@/components/animations/custom-cursor").then((mod) => mod.CustomCursor),
  { ssr: false }
);

export function PublicInteractions() {
  return (
    <>
      <ScrollProgress />
      <CommandPalette />
      <DeferredCustomCursor />
    </>
  );
}