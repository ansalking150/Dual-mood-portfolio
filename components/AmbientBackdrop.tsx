"use client";

import { useEffect, useRef, useState } from "react";

interface AmbientBackdropProps {
  placement: "hero" | "contact";
}

/**
 * Gives Liquid Glass real geometry and tonal contrast to bend:
 * - 3 large soft drifting blobs (monochrome greys/near-black in light; low-opacity red in dark)
 * - Faint 1px dot grid at 24px spacing
 * Automatically pauses animations when off-screen via IntersectionObserver.
 */
export function AmbientBackdrop({ placement }: AmbientBackdropProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(placement === "hero");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-paused={inView ? "false" : "true"}
      className={
        placement === "hero"
          ? "ambient-backdrop pointer-events-none absolute inset-x-0 top-0 -bottom-16 z-0 overflow-hidden"
          : "ambient-backdrop pointer-events-none absolute -inset-x-10 -top-24 -bottom-14 z-0"
      }
      style={
        placement === "contact"
          ? {
              maskImage:
                "radial-gradient(ellipse 92% 86% at 50% 54%, #000 52%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 92% 86% at 50% 54%, #000 52%, transparent 100%)",
            }
          : undefined
      }
    >
      {/* Faint 1px dot grid at 24px spacing */}
      <div className="ambient-dot-grid absolute inset-0" />

      {/* 3 soft drifting blobs (transform-only, 20-30s loops, paused off-screen) */}
      <div
        className={`ambient-blob ambient-blob-1 ${
          placement === "hero"
            ? "-top-12 right-[6%] h-[420px] w-[420px]"
            : "-top-16 right-[4%] h-[360px] w-[360px]"
        }`}
      />
      <div
        className={`ambient-blob ambient-blob-2 ${
          placement === "hero"
            ? "top-[120px] left-[36%] h-[360px] w-[360px]"
            : "bottom-[-40px] left-[12%] h-[320px] w-[320px]"
        }`}
      />
      <div
        className={`ambient-blob ambient-blob-3 ${
          placement === "hero"
            ? "bottom-[40px] left-[4%] h-[340px] w-[340px]"
            : "top-[24%] left-[48%] h-[280px] w-[280px]"
        }`}
      />
    </div>
  );
}
