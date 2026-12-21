import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  label: string;
  active?: boolean;
  className?: string;
}

export function StatusBadge({ label, active = true, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 border border-border-subtle bg-bg-secondary px-3 py-1 font-mono text-xs text-text-secondary",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2 rounded-full",
          active ? "bg-accent-lime" : "bg-accent-muted"
        )}
      />
      <span>{label}</span>
    </span>
  );
}