"use client";

import { useEffect, useId, useRef, useState } from "react";

type CursorMode =
  | "hidden"
  | "free"
  | "text"
  | "magnet"
  | "card-lens"
  | "surface";

const cursorMapCache = new Map<string, string>();

/**
 * Generates an sRGB displacement map for the cursor lens.
 * - kind === "magnify": 120x120 circular optical lens (~1.15x center magnification + stronger outer rim bend)
 * - kind === "rim": neutral (128,128) center, bending strictly near the outer rim
 * Cached by quantized dimensions so it is never regenerated every frame.
 */
function getCachedCursorMap(
  width: number,
  height: number,
  radius: number,
  kind: "rim" | "surface" | "magnify"
): { url: string; w: number; h: number } | null {
  const w = Math.max(24, Math.round(width / 4) * 4);
  const h = Math.max(24, Math.round(height / 4) * 4);
  const r = Math.min(Math.round(radius / 2) * 2, Math.floor(Math.min(w, h) / 2));
  const key = `${w}x${h}x${r}x${kind}`;

  const existing = cursorMapCache.get(key);
  if (existing) return { url: existing, w, h };

  // Cap cache size cleanly
  if (cursorMapCache.size > 48) {
    const firstKey = cursorMapCache.keys().next().value;
    if (firstKey) cursorMapCache.delete(firstKey);
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(w, h);
  const data = img.data;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const hx = w * 0.5;
  const hy = h * 0.5;
  const rr = Math.min(r, hx, hy);
  // Balanced optical rim: bends edge cleanly like thick liquid glass while keeping text in center clear
  const bezel = Math.min(
    kind === "magnify" ? 22 : kind === "surface" ? 13 : 10,
    rr
  );

  for (let y = 0; y < h; y++) {
    const dy = y + 0.5 - cy;
    const ay = Math.abs(dy);
    const qy = ay - (hy - rr);

    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const dx = x + 0.5 - cx;
      const ax = Math.abs(dx);
      const qx = ax - (hx - rr);

      let red = 128;
      let green = 128;

      if (kind === "magnify") {
        // Gentle ~1.15x center magnification with stronger optical rim curvature
        const dist = Math.hypot(dx, dy);
        const norm = dist / Math.max(1, rr);
        if (norm < 1 && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          // Linear radial inward offset gives ~1.15x uniform magnification in center,
          // transitioning smoothly into strong rim bend in outer ~22px
          const centerMag = norm * 0.32;
          const rimBoost = norm > 0.65 ? Math.pow((norm - 0.65) / 0.35, 1.8) * 0.64 : 0;
          const mag = Math.min(0.96, centerMag + rimBoost);
          red = Math.round(128 - nx * mag * 124);
          green = Math.round(128 - ny * mag * 124);
        }
      } else {
        const mx = Math.max(qx, 0);
        const my = Math.max(qy, 0);
        const sdf = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - rr;
        const distFromEdge = -sdf;
        if (distFromEdge >= 0 && distFromEdge < bezel) {
          const t = 1 - distFromEdge / bezel;
          const strength = t * t * (3 - 2 * t);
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
          red = Math.round(128 + nx * strength * 120);
          green = Math.round(128 + ny * strength * 120);
        }
      }

      data[idx] = Math.max(0, Math.min(255, red));
      data[idx + 1] = Math.max(0, Math.min(255, green));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL("image/png");
  if (!url) return null;
  cursorMapCache.set(key, url);
  return { url, w, h };
}

function getParsedRadius(el: HTMLElement, rect: DOMRect): number {
  const raw = window.getComputedStyle(el).borderRadius;
  const parsed = parseFloat(raw);
  if (!Number.isFinite(parsed)) return 16;
  return Math.min(parsed, Math.min(rect.width, rect.height) * 0.5);
}

export function CursorGlass() {
  const rawId = useId();
  const filterId = `cg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [enabled, setEnabled] = useState(false);
  const [canRefract, setCanRefract] = useState(false);
  const [filterMap, setFilterMap] = useState<{
    url: string;
    w: number;
    h: number;
    scale: number;
  } | null>(null);

  const lensRef = useRef<HTMLDivElement | null>(null);
  const canRefractRef = useRef(false);

  useEffect(() => {
    const coarseMq = window.matchMedia("(pointer: coarse)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const transpMq = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const isChromium =
      typeof navigator !== "undefined" && "userAgentData" in navigator;

    const sync = () => {
      const active = !coarseMq.matches && !reducedMq.matches;
      setEnabled(active);
      const refract = active && isChromium && !transpMq.matches;
      canRefractRef.current = refract;
      setCanRefract(refract);
    };

    sync();
    coarseMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);
    transpMq.addEventListener("change", sync);
    return () => {
      coarseMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
      transpMq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const lens = lensRef.current;
    if (!lens) return;

    let rafId = 0;
    let lastT = performance.now();

    // Spring-tracked cursor center
    let curX = -200;
    let curY = -200;
    let vx = 0;
    let vy = 0;
    let targetX = -200;
    let targetY = -200;
    let visible = false;
    let pressed = false;
    let pressScale = 1;
    let pressVel = 0;

    let mode: CursorMode = "hidden";
    let activeTarget: HTMLElement | null = null;
    let magnetEl: HTMLElement | null = null;
    let lastMapKey = "";
    let lastClientX = -200;
    let lastClientY = -200;
    // Suppress velocity rotation/stretch while shrinking back from a larger surface/magnet/card-lens
    let stretchLockedUntil = 0;

    const releaseMagnet = () => {
      if (magnetEl) {
        const el = magnetEl;
        el.style.transition =
          "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "translate3d(0px, 0px, 0px)";
        window.setTimeout(() => {
          if (magnetEl !== el) {
            el.style.transform = "";
            el.style.transition = "";
          }
        }, 310);
        magnetEl = null;
      }
    };

    const syncFilter = (
      nextMode: CursorMode,
      w: number,
      h: number,
      r: number
    ) => {
      if (!canRefractRef.current) return;
      // Never distort over paragraphs/headings or when hidden
      if (nextMode === "text" || nextMode === "hidden") {
        if (lastMapKey !== "none") {
          lastMapKey = "none";
          lens.style.removeProperty("--cg-backdrop");
        }
        return;
      }

      const kind =
        nextMode === "card-lens"
          ? "magnify"
          : nextMode === "surface"
          ? "surface"
          : "rim";
      const scale =
        nextMode === "card-lens"
          ? 28
          : nextMode === "free"
          ? 18
          : nextMode === "magnet"
          ? 16
          : 18;
      const bw = Math.max(24, Math.round(w / 4) * 4);
      const bh = Math.max(24, Math.round(h / 4) * 4);
      const br = Math.min(Math.round(r / 2) * 2, Math.floor(Math.min(bw, bh) / 2));
      const key = `${bw}x${bh}x${br}x${kind}x${scale}`;

      if (key === lastMapKey) return;
      lastMapKey = key;

      const map = getCachedCursorMap(bw, bh, br, kind);
      if (map) {
        setFilterMap({ url: map.url, w: map.w, h: map.h, scale });
        // Sweet spot: crisp ~0.65-0.9px optical softness + rich glass sheen/rim so it clearly feels like liquid glass while keeping text sharp
        const filterChain =
          nextMode === "card-lens"
            ? `url(#${filterId}) saturate(135%)`
            : nextMode === "surface"
            ? `url(#${filterId}) blur(0.85px) saturate(170%)`
            : nextMode === "magnet"
            ? `url(#${filterId}) blur(0.65px) saturate(165%)`
            : `url(#${filterId}) blur(1px) saturate(165%)`;
        lens.style.setProperty("--cg-backdrop", filterChain);
      }
    };

    const applyModeGeometry = (
      nextMode: CursorMode,
      el: HTMLElement | null,
      clientX: number,
      clientY: number
    ) => {
      const prevMode = mode;
      const leavingLargeShape =
        (prevMode === "surface" ||
          prevMode === "magnet" ||
          prevMode === "card-lens") &&
        (nextMode === "free" || nextMode === "text");

      if (leavingLargeShape) {
        // Prevent any diagonal flip/stretch while the large box calmly melts back into the 34px drop
        stretchLockedUntil = performance.now() + 340;
        // Ease starting anchor closer to the cursor so leaving a wide 1160px row never whips across the screen
        curX = curX + (clientX - curX) * 0.65;
        curY = curY + (clientY - curY) * 0.65;
        vx *= 0.2;
        vy *= 0.2;
      }

      mode = nextMode;
      activeTarget = el;
      lens.setAttribute("data-cursor-mode", nextMode);

      if (nextMode === "hidden") {
        releaseMagnet();
        syncFilter("hidden", 34, 34, 17);
        return;
      }

      if (nextMode === "magnet" && el) {
        const rect = el.getBoundingClientRect();
        const w = rect.width + 6;
        const h = rect.height + 6;
        const baseR = getParsedRadius(el, rect);
        const r = Math.min(baseR + 3, Math.min(w, h) * 0.5);

        // Pull element up to 4px toward pointer
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.5;
        const pullX = Math.max(-4, Math.min(4, (clientX - centerX) * 0.16));
        const pullY = Math.max(-4, Math.min(4, (clientY - centerY) * 0.16));

        if (magnetEl && magnetEl !== el) releaseMagnet();
        magnetEl = el;
        el.style.transition =
          "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(
          2
        )}px, 0)`;

        targetX = centerX + pullX;
        targetY = centerY + pullY;
        lens.style.width = `${w.toFixed(1)}px`;
        lens.style.height = `${h.toFixed(1)}px`;
        lens.style.borderRadius = `${r.toFixed(1)}px`;
        syncFilter("magnet", w, h, r);
        return;
      }

      releaseMagnet();

      if (nextMode === "surface" && el) {
        const rect = el.getBoundingClientRect();
        const r = getParsedRadius(el, rect);
        targetX = rect.left + rect.width * 0.5;
        targetY = rect.top + rect.height * 0.5;
        lens.style.width = `${rect.width.toFixed(1)}px`;
        lens.style.height = `${rect.height.toFixed(1)}px`;
        lens.style.borderRadius = `${r.toFixed(1)}px`;
        syncFilter("surface", rect.width, rect.height, r);
        return;
      }

      if (nextMode === "card-lens") {
        targetX = clientX;
        targetY = clientY;
        lens.style.width = "120px";
        lens.style.height = "120px";
        lens.style.borderRadius = "9999px";
        syncFilter("card-lens", 120, 120, 60);
        return;
      }

      // "free" or "text": 34px clear glass drop
      targetX = clientX;
      targetY = clientY;
      lens.style.width = "34px";
      lens.style.height = "34px";
      lens.style.borderRadius = "9999px";
      syncFilter(nextMode, 34, 34, 17);
    };

    const resolveTarget = (rawTarget: EventTarget | null, cx: number, cy: number) => {
      const node = rawTarget instanceof Element ? rawTarget : null;
      if (!node) {
        applyModeGeometry("free", null, cx, cy);
        return;
      }

      // Over nav -> fade out so Nav Liquid Lens (2A) takes over
      if (node.closest("header nav")) {
        applyModeGeometry("hidden", null, cx, cy);
        return;
      }

      // Over buttons, links, chips, icon buttons -> magnetic flow + 6px + up to 4px pull
      const mag = node.closest<HTMLElement>('[data-cursor="magnetic"]');
      if (mag) {
        applyModeGeometry("magnet", mag, cx, cy);
        return;
      }

      // Over project card -> 120px magnifying lens (preview panning keeps running)
      const card = node.closest<HTMLElement>('[data-cursor="card"]');
      if (card) {
        applyModeGeometry("card-lens", card, cx, cy);
        return;
      }

      // Over Also Shipped rows and credential cards -> soft glass highlight covering row/card
      const surf = node.closest<HTMLElement>('[data-cursor="surface"]');
      if (surf) {
        applyModeGeometry("surface", surf, cx, cy);
        return;
      }

      // Over paragraphs and headings -> small drop with zero distortion
      if (node.closest("p, h1, h2, h3, h4, h5, h6, dt, dd, strong")) {
        applyModeGeometry("text", null, cx, cy);
        return;
      }

      applyModeGeometry("free", null, cx, cy);
    };

    const startLoop = () => {
      if (rafId) return;
      lastT = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.004, (now - lastT) / 1000));
        lastT = now;

        // Re-sync bounding box while scrolling over magnet/surface
        if ((mode === "magnet" || mode === "surface") && activeTarget) {
          const rect = activeTarget.getBoundingClientRect();
          if (mode === "surface") {
            targetX = rect.left + rect.width * 0.5;
            targetY = rect.top + rect.height * 0.5;
          }
        }

        // Smooth critically-damped spring (calm, never jerky or whipping)
        const isShrinking = now < stretchLockedUntil;
        const stiffness = isShrinking
          ? 200
          : mode === "free" || mode === "text"
          ? 300
          : 250;
        const damping = isShrinking
          ? 28
          : mode === "free" || mode === "text"
          ? 30
          : 28;

        const ax = (targetX - curX) * stiffness - vx * damping;
        const ay = (targetY - curY) * stiffness - vy * damping;
        vx += ax * dt;
        vy += ay * dt;
        curX += vx * dt;
        curY += vy * dt;

        // Press squash spring (0.94 on press -> spring back to 1)
        const targetPress = pressed ? 0.94 : 1;
        const ap = (targetPress - pressScale) * 380 - pressVel * 24;
        pressVel += ap * dt;
        pressScale += pressVel * dt;

        // Gentle velocity stretch ONLY once settled as the small 34px drop (NEVER rotates a wide box)
        let rotDeg = 0;
        let sx = pressScale;
        let sy = pressScale;
        if (
          (mode === "free" || mode === "text") &&
          !isShrinking &&
          lens.offsetWidth <= 42 &&
          lens.offsetHeight <= 42
        ) {
          const speed = Math.hypot(vx, vy);
          if (speed > 40) {
            rotDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
            const stretch = 1 + Math.min(0.14, speed * 0.00024);
            sx = pressScale * stretch;
            sy = pressScale / Math.sqrt(stretch);
          }
        }

        lens.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
          2
        )}px, 0) translate(-50%, -50%) rotate(${rotDeg.toFixed(
          1
        )}deg) scale3d(${sx.toFixed(3)}, ${sy.toFixed(3)}, 1)`;

        const settled =
          Math.abs(targetX - curX) < 0.15 &&
          Math.abs(targetY - curY) < 0.15 &&
          Math.abs(vx) < 0.5 &&
          Math.abs(vy) < 0.5 &&
          Math.abs(targetPress - pressScale) < 0.002 &&
          Math.abs(pressVel) < 0.01;

        if (settled) {
          curX = targetX;
          curY = targetY;
          vx = 0;
          vy = 0;
          pressScale = targetPress;
          pressVel = 0;
          lens.style.transform = `translate3d(${curX.toFixed(
            2
          )}px, ${curY.toFixed(
            2
          )}px, 0) translate(-50%, -50%) scale3d(${pressScale.toFixed(
            3
          )}, ${pressScale.toFixed(3)}, 1)`;
          rafId = 0;
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (!visible) {
        visible = true;
        curX = e.clientX;
        curY = e.clientY;
        lens.setAttribute("data-visible", "true");
      }

      resolveTarget(e.target, e.clientX, e.clientY);
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pressed = true;
      startLoop();
    };

    const onPointerUp = () => {
      pressed = false;
      startLoop();
    };

    const onLeave = () => {
      visible = false;
      pressed = false;
      releaseMagnet();
      lens.setAttribute("data-visible", "false");
      lens.setAttribute("data-cursor-mode", "hidden");
    };

    const onScroll = () => {
      if (!visible) return;
      const elUnder = document.elementFromPoint(lastClientX, lastClientY);
      if (elUnder) {
        resolveTarget(elUnder, lastClientX, lastClientY);
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeave, { passive: true });

    return () => {
      releaseMagnet();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled, filterId]);

  if (!enabled) return null;

  return (
    <>
      {canRefract && filterMap ? (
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
                href={filterMap.url}
                x="0"
                y="0"
                width={filterMap.w}
                height={filterMap.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={filterMap.scale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      ) : null}

      <div
        ref={lensRef}
        aria-hidden="true"
        data-cursor-glass="true"
        data-cursor-mode="hidden"
        data-visible="false"
        data-refractive={canRefract ? "true" : "false"}
        className="cursor-glass"
      />
    </>
  );
}
