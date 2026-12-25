"use client";

import { useEffect, useRef } from "react";

export function AmbientEffects() {
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (coarse.matches || reduced.matches) return;

    const spot = spotlightRef.current;
    const core = coreRef.current;
    if (!spot || !core) return;

    let rafId = 0;
    let nextX = -999;
    let nextY = -999;
    let active = false;

    const flush = () => {
      rafId = 0;
      const px = `${nextX}px`;
      const py = `${nextY}px`;
      spot.style.setProperty("--x", px);
      spot.style.setProperty("--y", py);
      core.style.setProperty("--x", px);
      core.style.setProperty("--y", py);
      if (!active) {
        active = true;
        spot.setAttribute("data-active", "true");
        core.setAttribute("data-active", "true");
      }
    };

    const onMove = (e: MouseEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onLeave = () => {
      active = false;
      spot.setAttribute("data-active", "false");
      core.setAttribute("data-active", "false");
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Subtle dark-only ambient radial halo behind right side of hero (0 opacity in light) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] top-[-40px] z-0 h-[540px] w-[540px] rounded-full blur-[70px] transition-opacity duration-200"
        style={{
          opacity: "var(--hero-glow-opacity)",
          background:
            "radial-gradient(circle, rgba(255, 59, 48, 0.24) 0%, rgba(255, 59, 48, 0.08) 42%, transparent 72%)",
        }}
      />

      {/* Interactive cursor spotlight ("black hole") */}
      <div ref={spotlightRef} aria-hidden="true" className="cursor-spotlight" />
      <div ref={coreRef} aria-hidden="true" className="cursor-core" />

      {/* Full-screen SVG feTurbulence grain layer: 4.5% dark / 2% light */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
        style={{ opacity: "var(--grain-opacity)" }}
      >
        <filter id="portfolio-grain-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={3}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect
          width="100%"
          height="100%"
          filter="url(#portfolio-grain-filter)"
        />
      </svg>
    </>
  );
}
