"use client";

import { useEffect, useRef } from "react";

interface PhotonStreak {
  ribbonIndex: number;
  t: number;
  speed: number;
  length: number;
  hue: "blue" | "violet" | "maroon";
}

const STREAK_COLORS: Record<PhotonStreak["hue"], { head: string; tail: string }> = {
  blue: { head: "rgba(186, 230, 253, 0.95)", tail: "rgba(56, 189, 248, 0)" },
  violet: { head: "rgba(221, 214, 254, 0.95)", tail: "rgba(139, 92, 246, 0)" },
  maroon: { head: "rgba(254, 205, 211, 0.9)", tail: "rgba(159, 18, 57, 0)" },
};

const RIBBON_COUNT = 26;
const SEGMENTS_DESKTOP = 120;
const SEGMENTS_MOBILE = 64;

function computeWaveY(
  u: number,
  ribbonRatio: number,
  height: number,
  timeSec: number,
  pointerXNorm: number,
  pointerYNorm: number,
  pointerStrength: number
): number {
  // Asymmetric diagonal sweep rising gracefully on the right behind the dossier
  const baseLine = height * (0.28 + ribbonRatio * 0.62 - u * 0.24);

  // Layered low-frequency harmonic waves for silk-like contour flow
  const wave1 = Math.sin(u * 4.4 + timeSec * 0.42 + ribbonRatio * 3.1) * (height * 0.085);
  const wave2 = Math.cos(u * 2.5 - timeSec * 0.28 + ribbonRatio * 5.2) * (height * 0.055);
  const wave3 = Math.sin(u * 8.2 + timeSec * 0.6 + ribbonRatio * 1.4) * (height * 0.016);

  // Subtle magnetic bend near desktop pointer
  let pointerOffset = 0;
  if (pointerStrength > 0.001) {
    const dx = u - pointerXNorm;
    const dy = baseLine / Math.max(1, height) - pointerYNorm;
    const distSq = dx * dx + dy * dy;
    pointerOffset = Math.exp(-distSq * 11) * (dy < 0 ? -1 : 1) * 28 * pointerStrength;
  }

  // Taper slightly on the far left to keep typography zone calm and architectural
  const envelope = 0.45 + 0.55 * Math.pow(u, 0.85);

  return baseLine + (wave1 + wave2 + wave3) * envelope + pointerOffset;
}

export function HeroCyberBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionMql.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const pointer = {
      targetX: 0.72,
      targetY: 0.45,
      x: 0.72,
      y: 0.45,
      targetStrength: 0,
      strength: 0,
    };

    const hues: PhotonStreak["hue"][] = ["blue", "violet", "maroon"];
    const streaks: PhotonStreak[] = Array.from({ length: 10 }, (_, idx) => ({
      ribbonIndex: Math.floor((idx * RIBBON_COUNT) / 10) % RIBBON_COUNT,
      t: (idx * 0.137) % 1,
      speed: 0.075 + (idx % 4) * 0.018,
      length: 0.09 + (idx % 3) * 0.035,
      hue: hues[idx % hues.length] ?? "violet",
    }));

    function resize() {
      if (!container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawFrame(0, false);
    }

    function drawFrame(timeMs: number, animate: boolean) {
      if (!ctx) return;

      const timeSec = timeMs * 0.001;
      const isCompact = width < 768;
      const segments = isCompact ? SEGMENTS_MOBILE : SEGMENTS_DESKTOP;

      // Smooth pointer interpolation
      if (animate) {
        pointer.x += (pointer.targetX - pointer.x) * 0.06;
        pointer.y += (pointer.targetY - pointer.y) * 0.06;
        pointer.strength += (pointer.targetStrength - pointer.strength) * 0.05;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Controlled, High-End Atmospheric Wash (Deep Maroon / Royal Violet / Sapphire Blue)
      const rightGlowX = width * (0.76 + (animate ? Math.sin(timeSec * 0.25) * 0.03 : 0));
      const rightGlowY = height * (0.42 + (animate ? Math.cos(timeSec * 0.22) * 0.04 : 0));

      const violetWash = ctx.createRadialGradient(
        rightGlowX,
        rightGlowY,
        0,
        rightGlowX,
        rightGlowY,
        Math.max(width, height) * 0.56
      );
      violetWash.addColorStop(0, "rgba(109, 40, 217, 0.24)");
      violetWash.addColorStop(0.42, "rgba(37, 99, 235, 0.12)");
      violetWash.addColorStop(1, "rgba(16, 17, 20, 0)");
      ctx.fillStyle = violetWash;
      ctx.fillRect(0, 0, width, height);

      const maroonWash = ctx.createRadialGradient(
        width * 0.58,
        height * 0.88,
        0,
        width * 0.58,
        height * 0.88,
        Math.max(width, height) * 0.44
      );
      maroonWash.addColorStop(0, "rgba(159, 18, 57, 0.26)");
      maroonWash.addColorStop(0.55, "rgba(136, 19, 55, 0.08)");
      maroonWash.addColorStop(1, "rgba(16, 17, 20, 0)");
      ctx.fillStyle = maroonWash;
      ctx.fillRect(0, 0, width, height);

      const blueAccentWash = ctx.createRadialGradient(
        width * 0.92,
        height * 0.14,
        0,
        width * 0.92,
        height * 0.14,
        Math.max(width, height) * 0.34
      );
      blueAccentWash.addColorStop(0, "rgba(56, 189, 248, 0.18)");
      blueAccentWash.addColorStop(1, "rgba(16, 17, 20, 0)");
      ctx.fillStyle = blueAccentWash;
      ctx.fillRect(0, 0, width, height);

      // 2. Ultra-Fine Architectural Dot Matrix (fades smoothly to edges)
      const dotGap = isCompact ? 34 : 38;
      ctx.fillStyle = "rgba(196, 181, 253, 0.12)";
      for (let x = dotGap * 0.5; x < width; x += dotGap) {
        const edgeFadeX = Math.pow(x / width, 0.9);
        if (edgeFadeX < 0.28) continue;
        for (let y = dotGap * 0.5; y < height; y += dotGap) {
          const vFade = 1 - Math.abs((y / height) - 0.5) * 1.4;
          if (vFade <= 0) continue;
          ctx.globalAlpha = edgeFadeX * vFade * 0.65;
          ctx.fillRect(x, y, 1.25, 1.25);
        }
      }
      ctx.globalAlpha = 1;

      // 3. Flowing 3D-Perspective Neural Contour Ribbons (Maroon -> Violet -> Electric Blue)
      for (let r = 0; r < RIBBON_COUNT; r++) {
        const ribbonRatio = r / (RIBBON_COUNT - 1);
        const isPrimary = r % 5 === 0;
        const baseAlpha = isPrimary ? 0.52 : 0.14 + Math.sin(ribbonRatio * Math.PI) * 0.16;

        const ribbonGrad = ctx.createLinearGradient(0, 0, width, 0);
        ribbonGrad.addColorStop(0, "rgba(159, 18, 57, 0)");
        ribbonGrad.addColorStop(0.24, `rgba(159, 18, 57, ${(baseAlpha * 0.72).toFixed(3)})`); // Deep Maroon
        ribbonGrad.addColorStop(0.56, `rgba(124, 58, 237, ${baseAlpha.toFixed(3)})`); // Royal Violet
        ribbonGrad.addColorStop(0.84, `rgba(56, 189, 248, ${(baseAlpha * 1.05).toFixed(3)})`); // Cyber Blue
        ribbonGrad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.strokeStyle = ribbonGrad;
        ctx.lineWidth = isPrimary ? 1.35 : 0.85;
        ctx.beginPath();

        for (let s = 0; s <= segments; s++) {
          const u = s / segments;
          const x = u * width;
          const y = computeWaveY(
            u,
            ribbonRatio,
            height,
            timeSec,
            pointer.x,
            pointer.y,
            pointer.strength
          );

          if (s === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      // 4. Sleek Traveling Photon Streaks Gliding Along Signal Curves
      if (animate) {
        const dt = 0.016;
        ctx.lineCap = "round";

        for (let i = 0; i < streaks.length; i++) {
          const streak = streaks[i];
          if (!streak) continue;

          streak.t += streak.speed * dt;
          if (streak.t > 1.18) {
            streak.t = -streak.length;
            streak.ribbonIndex = (streak.ribbonIndex + 7) % RIBBON_COUNT;
          }

          const headU = Math.min(1, streak.t);
          const tailU = Math.max(0, streak.t - streak.length);
          if (headU <= tailU) continue;

          const ribbonRatio = streak.ribbonIndex / (RIBBON_COUNT - 1);
          const headX = headU * width;
          const headY = computeWaveY(
            headU,
            ribbonRatio,
            height,
            timeSec,
            pointer.x,
            pointer.y,
            pointer.strength
          );
          const tailX = tailU * width;
          const tailY = computeWaveY(
            tailU,
            ribbonRatio,
            height,
            timeSec,
            pointer.x,
            pointer.y,
            pointer.strength
          );

          const palette = STREAK_COLORS[streak.hue];
          const streakGrad = ctx.createLinearGradient(tailX, tailY, headX, headY);
          streakGrad.addColorStop(0, palette.tail);
          streakGrad.addColorStop(1, palette.head);

          ctx.strokeStyle = streakGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();

          const steps = 16;
          for (let step = 0; step <= steps; step++) {
            const u = tailU + ((headU - tailU) * step) / steps;
            const sx = u * width;
            const sy = computeWaveY(
              u,
              ribbonRatio,
              height,
              timeSec,
              pointer.x,
              pointer.y,
              pointer.strength
            );
            if (step === 0) {
              ctx.moveTo(sx, sy);
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();

          // Tiny crisp leading point (no giant blurry bubble)
          ctx.fillStyle = palette.head;
          ctx.beginPath();
          ctx.arc(headX, headY, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function loop(timeMs: number) {
      if (reducedMotion || !isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(timeMs, true);
      rafId = requestAnimationFrame(loop);
    }

    function startIfAllowed() {
      if (reducedMotion || !isVisible || !isTabVisible || rafId !== 0) return;
      rafId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startIfAllowed();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startIfAllowed();
      } else {
        stopLoop();
      }
    };

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        drawFrame(0, false);
      } else {
        startIfAllowed();
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (inside && rect.width > 0 && rect.height > 0) {
        pointer.targetX = (event.clientX - rect.left) / rect.width;
        pointer.targetY = (event.clientY - rect.top) / rect.height;
        pointer.targetStrength = 1;
      } else {
        pointer.targetStrength = 0;
      }
    };

    const onMouseLeave = () => {
      pointer.targetStrength = 0;
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionMql.addEventListener("change", onReducedMotionChange);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    resize();
    startIfAllowed();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionMql.removeEventListener("change", onReducedMotionChange);
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Crisp directional mask: keeps left headline super legible, opens fully on the right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(98deg, rgba(16, 17, 20, 0.88) 0%, rgba(16, 17, 20, 0.62) 42%, rgba(16, 17, 20, 0.14) 76%, rgba(16, 17, 20, 0.36) 100%)",
        }}
      />

      {/* Soft top & bottom transitions so there are no harsh seams */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg-primary/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg-primary via-bg-primary/60 to-transparent" />
    </div>
  );
}