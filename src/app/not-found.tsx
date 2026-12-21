import Link from "next/link";
import { EditorialContainer } from "@/components/shared/editorial-container";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <EditorialContainer as="main" className="flex min-h-[70vh] flex-col justify-center py-24">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-lime">ERROR // 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-text-primary sm:text-5xl">
        Route not found.
      </h1>
      <p className="mt-4 max-w-md text-sm text-text-secondary">
        The resource you requested does not exist or has been moved.
      </p>
      <div className="mt-8">
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Return Home
        </Link>
      </div>
    </EditorialContainer>
  );
}