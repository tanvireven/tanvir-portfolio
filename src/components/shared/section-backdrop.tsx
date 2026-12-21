interface SectionBackdropProps {
  variant: "capabilities" | "background" | "contact";
}

export function SectionBackdrop({ variant }: SectionBackdropProps) {
  if (variant === "capabilities") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Subtle Sapphire Blue -> Royal Violet atmospheric wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 68% at 14% 18%, rgba(56, 189, 248, 0.11) 0%, transparent 65%), radial-gradient(ellipse 56% 72% at 86% 62%, rgba(124, 58, 237, 0.14) 0%, transparent 68%), radial-gradient(ellipse 40% 50% at 52% 95%, rgba(159, 18, 57, 0.09) 0%, transparent 70%)",
          }}
        />

        {/* Fine architectural dot matrix feathered softly to edges */}
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage: "radial-gradient(rgba(196, 181, 253, 0.2) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 85% 80% at 50% 50%, #000 35%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 80% at 50% 50%, #000 35%, transparent 100%)",
          }}
        />

        {/* Top & bottom seamless fades into #101114 */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-bg-primary to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg-primary to-transparent" />
      </div>
    );
  }

  if (variant === "contact") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Asymmetric Deep Maroon -> Royal Violet -> Cyber Blue wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 54% 62% at 84% 20%, rgba(56, 189, 248, 0.13) 0%, transparent 66%), radial-gradient(ellipse 58% 68% at 62% 58%, rgba(124, 58, 237, 0.14) 0%, transparent 68%), radial-gradient(ellipse 52% 62% at 14% 82%, rgba(159, 18, 57, 0.15) 0%, transparent 68%)",
          }}
        />

        {/* Fine architectural drafting grid */}
        <div
          className="absolute inset-0 opacity-55"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(130, 147, 166, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(130, 147, 166, 0.08) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage:
              "radial-gradient(ellipse 90% 85% at 50% 42%, #000 32%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 85% at 50% 42%, #000 32%, transparent 100%)",
          }}
        />

        {/* Subtle micro-dot overlay on right side */}
        <div
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage: "radial-gradient(rgba(196, 181, 253, 0.22) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse 46% 65% at 86% 28%, #000 10%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 46% 65% at 86% 28%, #000 10%, transparent 100%)",
          }}
        />

        {/* Seamless top & bottom fades */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-bg-primary/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg-primary to-transparent" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Subtle Deep Maroon -> Royal Violet -> Sapphire ambient wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 56% 70% at 82% 28%, rgba(159, 18, 57, 0.16) 0%, transparent 66%), radial-gradient(ellipse 58% 66% at 18% 72%, rgba(109, 40, 217, 0.13) 0%, transparent 68%), radial-gradient(ellipse 42% 52% at 54% 12%, rgba(37, 99, 235, 0.09) 0%, transparent 70%)",
        }}
      />

      {/* Crisp drafting coordinate grid feathered at outer edges */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(130, 147, 166, 0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(130, 147, 166, 0.085) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 88% 82% at 50% 50%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 82% at 50% 50%, #000 30%, transparent 100%)",
        }}
      />

      {/* Top & bottom seamless fades into #101114 */}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-bg-primary to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg-primary to-transparent" />
    </div>
  );
}