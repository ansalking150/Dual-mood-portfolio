"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

export type LiquidGlassVariant =
  | "default"
  | "nav"
  | "lens"
  | "pill"
  | "control";

interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "nav" | "span";
  variant?: LiquidGlassVariant;
  /** Border radius in px (use 999 for pills/circles; automatically clamped to min(w,h)/2) */
  radius?: number;
  /** Width of the refractive bezel near the edge in px (default 18) */
  bezelWidth?: number;
  /** SVG feDisplacementMap scale (default 35) */
  refractionScale?: number;
  /** Full convex dome refraction (used by Hero Lens to magnify & bend underneath) */
  dome?: boolean;
  /** Enable Chromium SVG refraction (auto-disabled on non-Chromium, coarse pointer, reduced transparency) */
  refraction?: boolean;
  /** Enable rAF-driven pointer specular highlight (auto-disabled on coarse pointer) */
  specular?: boolean;
  /** Optional dynamic blur override in px */
  blurPx?: number;
  children?: ReactNode;
}

/**
 * Generates an sRGB displacement map data URL at the exact pixel dimensions and
 * corner radius of the glass surface. Neutral grey (128, 128) in the centre so
 * text remains razor-sharp; smooth optical refraction within `bezelWidth` of
 * the edge (or across the whole disc when `dome` is true).
 */
function generateDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bezelWidth: number,
  dome: boolean
): string {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const data = img.data;

  const cx = w * 0.5;
  const cy = h * 0.5;
  const hx = w * 0.5;
  const hy = h * 0.5;
  const r = Math.min(radius, hx, hy);
  const effectiveBezel = Math.min(bezelWidth, Math.min(hx, hy));

  for (let y = 0; y < h; y++) {
    const dy = y + 0.5 - cy;
    const ay = Math.abs(dy);
    const qy = ay - (hy - r);

    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dx = x + 0.5 - cx;
      const ax = Math.abs(dx);
      const qx = ax - (hx - r);

      let red = 128;
      let green = 128;

      if (dome) {
        // Convex optical magnifying lens profile (radial refraction)
        const dist = Math.hypot(dx, dy);
        const normDist = dist / Math.max(1, r);
        if (normDist < 1 && dist > 0.001) {
          // Gentle magnification in center, stronger refraction near rim
          const rimCurve = Math.pow(normDist, 1.35) * (0.45 + 0.55 * normDist);
          const nx = dx / dist;
          const ny = dy / dist;
          // Negative inward pull gives convex magnification look
          red = Math.round(128 - nx * rimCurve * 124);
          green = Math.round(128 - ny * rimCurve * 124);
        }
      } else {
        // Signed distance to rounded-rect boundary (negative inside)
        const mx = Math.max(qx, 0);
        const my = Math.max(qy, 0);
        const sdf = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
        const distFromEdge = -sdf;

        if (distFromEdge >= 0 && distFromEdge < effectiveBezel) {
          // Smooth optical bevel: 0 at inner bezel edge -> 1 at outer rim
          const t = 1 - distFromEdge / effectiveBezel;
          const strength = t * t * (3 - 2 * t) * Math.sin(t * Math.PI * 0.5);

          let nx = 0;
          let ny = 0;
          if (qx > 0 && qy > 0) {
            const len = Math.hypot(qx, qy) || 1;
            nx = (qx / len) * (dx >= 0 ? 1 : -1);
            ny = (qy / len) * (dy >= 0 ? 1 : -1);
          } else if (qx > qy) {
            nx = dx >= 0 ? 1 : -1;
          } else {
            ny = dy >= 0 ? 1 : -1;
          }

          red = Math.round(128 + nx * strength * 124);
          green = Math.round(128 + ny * strength * 124);
        }
      }

      data[idx] = Math.max(0, Math.min(255, red));
      data[idx + 1] = Math.max(0, Math.min(255, green));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

export function LiquidGlass({
  as = "div",
  variant = "default",
  radius = 22,
  bezelWidth = 18,
  refractionScale = 35,
  dome = false,
  refraction = true,
  specular = true,
  blurPx,
  className = "",
  style,
  children,
  ...rest
}: LiquidGlassProps) {
  const rawId = useId();
  const filterId = `lg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const elRef = useRef<HTMLElement | null>(null);
  const [mapState, setMapState] = useState<{
    url: string;
    w: number;
    h: number;
  } | null>(null);
  const [canRefract, setCanRefract] = useState(false);

  // Detect Chromium progressive enhancement strictly via 'userAgentData' in navigator
  useEffect(() => {
    if (!refraction) {
      setCanRefract(false);
      return;
    }
    const isChromium =
      typeof navigator !== "undefined" && "userAgentData" in navigator;
    if (!isChromium) {
      setCanRefract(false);
      return;
    }

    const coarseMq = window.matchMedia("(pointer: coarse)");
    const transpMq = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const update = () => {
      setCanRefract(!coarseMq.matches && !transpMq.matches);
    };
    update();

    coarseMq.addEventListener("change", update);
    transpMq.addEventListener("change", update);
    return () => {
      coarseMq.removeEventListener("change", update);
      transpMq.removeEventListener("change", update);
    };
  }, [refraction]);

  // Generate and regenerate displacement map on resize
  useEffect(() => {
    if (!canRefract) {
      setMapState(null);
      return;
    }
    const el = elRef.current;
    if (!el) return;

    let rafId = 0;
    let lastW = 0;
    let lastH = 0;

    const rebuild = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w < 4 || h < 4) return;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      const url = generateDisplacementMap(w, h, radius, bezelWidth, dome);
      if (url) {
        setMapState({ url, w, h });
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(rebuild);
    };

    rebuild();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);

    return () => {
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canRefract, radius, bezelWidth, dome]);

  // Pointer-following specular highlight via CSS variables in rAF
  useEffect(() => {
    if (!specular) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const el = elRef.current;
    if (!el) return;

    let rafId = 0;
    let px = 0;
    let py = 0;

    const flush = () => {
      rafId = 0;
      el.style.setProperty("--gx", `${px.toFixed(1)}px`);
      el.style.setProperty("--gy", `${py.toFixed(1)}px`);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      px = e.clientX - rect.left;
      py = e.clientY - rect.top;
      el.setAttribute("data-specular-active", "true");
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      el.removeAttribute("data-specular-active");
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [specular]);

  const defaultBlur =
    variant === "lens" ? 1.5 : variant === "pill" ? 10 : variant === "control" ? 12 : 14;
  const resolvedBlur = blurPx ?? defaultBlur;
  const hasRefraction = Boolean(canRefract && mapState?.url);

  const backdropValue = hasRefraction
    ? `url(#${filterId}) blur(${resolvedBlur}px) saturate(180%)`
    : `blur(${resolvedBlur}px) saturate(180%)`;

  const mergedStyle: CSSProperties = {
    borderRadius: radius >= 999 ? "9999px" : `${radius}px`,
    ...style,
    ...(hasRefraction || blurPx !== undefined
      ? ({
          "--lg-backdrop": backdropValue,
        } as CSSProperties)
      : {}),
  };

  const Tag = as;

  return (
    <>
      {hasRefraction && mapState ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapState.url}
                x="0"
                y="0"
                width={mapState.w}
                height={mapState.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={refractionScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      ) : null}

      <Tag
        ref={elRef as never}
        data-liquid-glass={variant}
        data-refractive={hasRefraction ? "true" : "false"}
        className={`liquid-glass ${className}`}
        style={mergedStyle}
        {...rest}
      >
        {children}
      </Tag>
    </>
  );
}
