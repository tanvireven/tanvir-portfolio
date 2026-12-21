import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  index,
  label,
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "border-b border-border-subtle pb-6 md:grid md:grid-cols-12 md:items-end md:gap-6",
        className
      )}
    >
      <div className="md:col-span-7">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">
          [{index}] // {label}
        </p>
        <h2 className="font-display text-3xl font-semibold text-text-primary sm:text-4xl">
          {title}
        </h2>
      </div>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-text-secondary md:col-span-5 md:mt-0">
          {description}
        </p>
      ) : null}
    </div>
  );
}