"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";

const POINTER_QUERY = "(pointer: fine) and (hover: hover)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeDesktopCursorSupport(onStoreChange: () => void) {
  const fineMql = window.matchMedia(POINTER_QUERY);
  const reducedMql = window.matchMedia(REDUCED_MOTION_QUERY);

  fineMql.addEventListener("change", onStoreChange);
  reducedMql.addEventListener("change", onStoreChange);

  return () => {
    fineMql.removeEventListener("change", onStoreChange);
    reducedMql.removeEventListener("change", onStoreChange);
  };
}

function getDesktopCursorSnapshot(): boolean {
  return (
    window.matchMedia(POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getServerSnapshot(): boolean {
  return false;
}

export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribeDesktopCursorSupport,
    getDesktopCursorSnapshot,
    getServerSnapshot
  );

  const [visible, setVisible] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 500, damping: 38, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 500, damping: 38, mass: 0.5 });

  useEffect(() => {
    if (!enabled) return;

    const onMouseMove = (event: MouseEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);
    };

    const onMouseOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const labelHost = target.closest<HTMLElement>("[data-cursor]");
      if (labelHost?.dataset.cursor) {
        setCursorLabel(labelHost.dataset.cursor);
        setHoverInteractive(true);
        return;
      }

      setCursorLabel(null);
      const interactive = target.closest("a, button, input, select, textarea, [role='button']");
      setHoverInteractive(Boolean(interactive));
    };

    const onMouseLeave = () => {
      setVisible(false);
      setHoverInteractive(false);
      setCursorLabel(null);
    };

    const onMouseDown = () => setPressed(true);
    const onMouseUp = () => setPressed(false);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[60] hidden md:block"
      style={{
        x: smoothX,
        y: smoothY,
      }}
    >
      {cursorLabel ? (
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: pressed ? 0.92 : 1, opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="-translate-x-1/2 -translate-y-1/2 border border-accent-lime bg-bg-primary/95 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-accent-lime shadow-lg"
        >
          {cursorLabel}
        </motion.div>
      ) : (
        <motion.div
          animate={{
            scale: pressed ? 0.75 : hoverInteractive ? 1.6 : 1,
            opacity: hoverInteractive ? 0.9 : 0.65,
          }}
          transition={{ duration: 0.15 }}
          className="-translate-x-1/2 -translate-y-1/2 h-4 w-4 rounded-full border border-accent-lime bg-accent-lime/15"
        />
      )}
    </motion.div>
  );
}