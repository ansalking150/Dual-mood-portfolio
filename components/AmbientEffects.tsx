"use client";

import { CursorGlass } from "./CursorGlass";

export function AmbientEffects() {
  return (
    <>
      {/* Unified Cursor Glass (Section 2B) — replaces the old "black hole" spotlight */}
      <CursorGlass />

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
