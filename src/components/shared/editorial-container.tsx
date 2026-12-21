import * as React from "react";
import { cn } from "@/lib/utils";

interface EditorialContainerProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "main" | "header" | "footer" | "article";
}

export function EditorialContainer({
  as: Component = "div",
  className,
  children,
  ...props
}: EditorialContainerProps) {
  return (
    <Component
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    >
      {children}
    </Component>
  );
}