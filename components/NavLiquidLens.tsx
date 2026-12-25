"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useReducedMotion } from "framer-motion";

export type NavSection = "work" | "about" | "contact";

export const NAV_ITEMS: readonly {
  id: NavSection;
  label: string;
  href: string;
}[] = [
  { id: "work", label: "WORK", href: "#work" },
  { id: "about", label: "ABOUT", href: "#about" },
  { id: "contact", label: "CONTACT", href: "#contact" },
];

interface NavLiquidLensProps {
  onLensActiveChange?: (active: boolean) => void;
}

interface LinkMetric {
  id: NavSection;
  left: number;
  width: number;
  center: number;
}

/**
 * Generates an sRGB rounded-pill displacement map sized to the exact lens
 * window: neutral (128,128) in the center (razor-sharp magnified text) and
 * strong optical bending strictly in the outer ~16px rim.
 */
function generateNavLensMap(w: number, h: number, bezel = 16): string {
  const cw = Math.max(4, Math.round(w));
  const ch = Math.max(4, Math.round(h));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(cw, ch);
  const data = img.data;
  const cx = cw * 0.5;
  const cy = ch * 0.5;
  const hx = cw * 0.5;
  const hy = ch * 0.5;
  const r = Math.min(hx, hy);
  const effBezel = Math.min(bezel, r);

  for (let y = 0; y < ch; y++) {
    const dy = y + 0.5 - cy;
    const ay = Math.abs(dy);
    const qy = ay - (hy - r);

    for (let x = 0; x < cw; x++) {
      const idx = (y * cw + x) * 4;
      const dx = x + 0.5 - cx;
      const ax = Math.abs(dx);
      const qx = ax - (hx - r);

      const mx = Math.max(qx, 0);
      const my = Math.max(qy, 0);
      const sdf = Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
      const distFromEdge = -sdf;

      let red = 128;
      let green = 128;

      if (distFromEdge >= 0 && distFromEdge < effBezel) {
        const t = 1 - distFromEdge / effBezel;
        const strength = Math.pow(t, 1.45);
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

      data[idx] = Math.max(0, Math.min(255, red));
      data[idx + 1] = Math.max(0, Math.min(255, green));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

const mapCache = new Map<string, string>();
function getCachedNavLensMap(w: number, h: number): string {
  const bw = Math.max(40, Math.round(w / 4) * 4);
  const bh = Math.max(40, Math.round(h / 4) * 4);
  const key = `${bw}x${bh}`;
  let url = mapCache.get(key);
  if (!url) {
    url = generateNavLensMap(bw, bh, 14);
    if (url) mapCache.set(key, url);
  }
  return url || "";
}

const REST_HEIGHT = 40;
// Spills ~10px above and below the 62px nav bar (62 + 20 = 82px)
const ACTIVE_HEIGHT = 82;

export function NavLiquidLens({ onLensActiveChange }: NavLiquidLensProps) {
  const reduced = useReducedMotion();
  const rawId = useId();
  const filterId = `nav-ca-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const realRowRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const cloneRef = useRef<HTMLDivElement | null>(null);
  const linkElsRef = useRef<Record<NavSection, HTMLAnchorElement | null>>({
    work: null,
    about: null,
    contact: null,
  });

  const [scrollSection, setScrollSection] = useState<NavSection>("work");
  const [displaySection, setDisplaySection] = useState<NavSection>("work");
  const displaySectionRef = useRef<NavSection>("work");
  const [isActive, setIsActive] = useState(false);
  const [supportsSvgFilter, setSupportsSvgFilter] = useState(false);
  const supportsSvgFilterRef = useRef(false);
  const [lensFilterMap, setLensFilterMap] = useState<{
    url: string;
    w: number;
    h: number;
  } | null>(null);

  const metricsRef = useRef<LinkMetric[]>([]);
  const trackWidthRef = useRef(0);
  const reducedRef = useRef(Boolean(reduced));
  reducedRef.current = Boolean(reduced);

  const physRef = useRef({
    cx: 0,
    vx: 0,
    w: 76,
    vw: 0,
    targetCx: 0,
    targetW: 76,
    initialized: false,
    dragging: false,
    pointerId: -1,
    lastPointerX: 0,
    lastPointerT: 0,
    pointerVel: 0,
    active: false,
    hovering: false,
    calmReturn: false,
    travelTimer: 0 as number,
    cutoutTimer: 0 as number,
    rafId: 0 as number,
    lastFrameT: 0,
  });

  // Detect Safari: keep magnification, rim & spring without risking broken feImage displacement
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent;
    const isSafari =
      /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);
    supportsSvgFilterRef.current = !isSafari;
    setSupportsSvgFilter(!isSafari);
  }, []);

  const setLensActive = useCallback(
    (next: boolean) => {
      const effective = reducedRef.current ? false : next;
      if (physRef.current.active !== effective) {
        physRef.current.active = effective;
        setIsActive(effective);
        onLensActiveChange?.(effective);
      }
    },
    [onLensActiveChange]
  );

  // Paint lens DOM directly from spring state at 60-120fps (zero per-frame React state updates)
  const paintLens = useCallback(
    (cx: number, restW: number, active: boolean, speedPxPerSec: number) => {
      const lens = lensRef.current;
      const clone = cloneRef.current;
      const realRow = realRowRef.current;
      if (!lens) return;

      // Active lens is ~1.3x wider (minimum 114px so WORK/ABOUT/CONTACT sit cleanly in sharp center) & spills ~10px top/bottom
      const drawW = active ? Math.max(114, restW * 1.36) : restW;
      const drawH = active ? ACTIVE_HEIGHT : REST_HEIGHT;

      // Velocity-proportional stretch in direction of travel
      const speedStretch = active
        ? Math.min(0.18, Math.abs(speedPxPerSec) * 0.00024)
        : 0;
      const scaleX = 1 + speedStretch;
      const scaleY = 1 / Math.sqrt(scaleX);

      const left = cx - drawW * 0.5;

      lens.style.width = `${drawW.toFixed(1)}px`;
      lens.style.height = `${drawH.toFixed(1)}px`;
      lens.style.transform = `translate3d(${left.toFixed(
        2
      )}px, -50%, 0) scale3d(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}, 1)`;

      // Sync cached displacement map dimensions to the exact lens window size
      if (active && supportsSvgFilterRef.current) {
        const bw = Math.max(40, Math.round(drawW / 4) * 4);
        const bh = Math.max(40, Math.round(drawH / 4) * 4);
        setLensFilterMap((prev) => {
          if (prev && prev.w === bw && prev.h === bh) return prev;
          const url = getCachedNavLensMap(bw, bh);
          return url ? { url, w: bw, h: bh } : prev;
        });
      }

      // Align the 1.15x magnified label clone pixel-for-pixel with the real labels underneath
      if (clone) {
        const tw = trackWidthRef.current;
        clone.style.width = `${tw}px`;
        clone.style.transformOrigin = `${cx.toFixed(2)}px 50%`;
        const mag = active ? 1.15 : 1;
        clone.style.transform = `translate3d(${(-left).toFixed(
          2
        )}px, -50%, 0) scale(${mag})`;
      }

      // Cut out real labels inside active lens; on leave, release smoothly after clone fades to avoid flicker
      if (realRow) {
        const p = physRef.current;
        if (active) {
          if (p.cutoutTimer) {
            window.clearTimeout(p.cutoutTimer);
            p.cutoutTimer = 0;
          }
          const maskL = Math.max(0, left + 5);
          const maskR = Math.max(maskL, left + drawW - 5);
          realRow.style.setProperty("--lens-l", `${maskL.toFixed(1)}px`);
          realRow.style.setProperty("--lens-r", `${maskR.toFixed(1)}px`);
          realRow.setAttribute("data-lens-cutout", "true");
        } else if (realRow.hasAttribute("data-lens-cutout") && !p.cutoutTimer) {
          p.cutoutTimer = window.setTimeout(() => {
            p.cutoutTimer = 0;
            if (!physRef.current.active) {
              realRow.removeAttribute("data-lens-cutout");
            }
          }, 160);
        }
      }
    },
    []
  );

  const startLoop = useCallback(() => {
    const p = physRef.current;
    if (p.rafId) return;
    p.lastFrameT = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - p.lastFrameT) / 1000));
      p.lastFrameT = now;

      if (reducedRef.current) {
        p.cx = p.targetCx;
        p.w = p.targetW;
        p.vx = 0;
        p.vw = 0;
        paintLens(p.cx, p.w, false, 0);
        p.rafId = 0;
        return;
      }

      if (p.dragging) {
        p.w += (p.targetW - p.w) * Math.min(1, dt * 16);
        p.pointerVel *= Math.pow(0.04, dt);
        paintLens(p.cx, p.w, p.active, p.pointerVel);
        p.rafId = window.requestAnimationFrame(step);
        return;
      }

      // Calm critically-damped return on mouse leave; tactile soft spring with one gentle overshoot on hover/release snap
      const stiffness = p.calmReturn ? 165 : 275;
      const damping = p.calmReturn ? 25 : 22;
      const ax = (p.targetCx - p.cx) * stiffness - p.vx * damping;
      p.vx += ax * dt;
      p.cx += p.vx * dt;

      const aw = (p.targetW - p.w) * (p.calmReturn ? 180 : 300) - p.vw * 26;
      p.vw += aw * dt;
      p.w += p.vw * dt;

      paintLens(p.cx, p.w, p.active, p.vx);

      const settled =
        Math.abs(p.targetCx - p.cx) < 0.2 &&
        Math.abs(p.vx) < 0.8 &&
        Math.abs(p.targetW - p.w) < 0.2 &&
        Math.abs(p.vw) < 0.8;

      if (settled) {
        p.cx = p.targetCx;
        p.w = p.targetW;
        p.vx = 0;
        p.vw = 0;
        paintLens(p.cx, p.w, p.active, 0);
        p.rafId = 0;
      } else {
        p.rafId = window.requestAnimationFrame(step);
      }
    };

    p.rafId = window.requestAnimationFrame(step);
  }, [paintLens]);

  const measureLinks = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    trackWidthRef.current = track.offsetWidth;
    const list: LinkMetric[] = [];
    for (const item of NAV_ITEMS) {
      const el = linkElsRef.current[item.id];
      if (!el) continue;
      list.push({
        id: item.id,
        left: el.offsetLeft,
        width: el.offsetWidth,
        center: el.offsetLeft + el.offsetWidth * 0.5,
      });
    }
    metricsRef.current = list;

    const current =
      list.find((m) => m.id === displaySectionRef.current) || list[0];
    if (current) {
      const p = physRef.current;
      p.targetCx = current.center;
      p.targetW = current.width;
      if (!p.initialized) {
        p.cx = current.center;
        p.w = current.width;
        p.initialized = true;
      }
      paintLens(p.cx, p.w, p.active, 0);
    }
  }, [paintLens]);

  const moveToSection = useCallback(
    (section: NavSection) => {
      const metric = metricsRef.current.find((m) => m.id === section);
      if (!metric) return;
      const p = physRef.current;
      p.targetCx = metric.center;
      p.targetW = metric.width;
      displaySectionRef.current = section;
      setDisplaySection(section);
      startLoop();
    },
    [startLoop]
  );

  // Measure on mount/resize; cancel timers/rAF ONLY on unmount so hover/drag springs never abort
  useEffect(() => {
    measureLinks();
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => measureLinks());
    ro.observe(track);
    window.addEventListener("resize", measureLinks, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureLinks);
    };
  }, [measureLinks]);

  useEffect(() => {
    return () => {
      const p = physRef.current;
      if (p.rafId) window.cancelAnimationFrame(p.rafId);
      if (p.travelTimer) window.clearTimeout(p.travelTimer);
      if (p.cutoutTimer) window.clearTimeout(p.cutoutTimer);
    };
  }, []);

  // Track active scroll section
  useEffect(() => {
    let rafId = 0;

    const computeScrollSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const docH = document.documentElement.scrollHeight;

      let next: NavSection = "work";
      if (scrollY + vh >= docH - 120) {
        next = "contact";
      } else {
        const aboutEl = document.getElementById("about");
        const contactEl = document.getElementById("contact");
        const triggerY = scrollY + Math.min(260, vh * 0.34);
        if (contactEl && triggerY >= contactEl.offsetTop) {
          next = "contact";
        } else if (aboutEl && triggerY >= aboutEl.offsetTop) {
          next = "about";
        } else {
          next = "work";
        }
      }

      setScrollSection((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(computeScrollSection);
    };

    computeScrollSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Sync flat rest capsule with scroll section when idle
  useEffect(() => {
    const p = physRef.current;
    if (p.dragging || p.hovering || p.travelTimer) return;
    moveToSection(scrollSection);
  }, [scrollSection, moveToSection]);

  const findNearestMetric = (localX: number): LinkMetric | null => {
    const list = metricsRef.current;
    if (!list.length) return null;
    let best = list[0];
    let bestDist = Math.abs(localX - best.center);
    for (let i = 1; i < list.length; i++) {
      const d = Math.abs(localX - list[i].center);
      if (d < bestDist) {
        best = list[i];
        bestDist = d;
      }
    }
    return best;
  };

  const scrollToSection = (section: NavSection) => {
    const target = document.getElementById(section);
    if (target) {
      target.scrollIntoView({ behavior: reducedRef.current ? "auto" : "smooth" });
    }
  };

  // Pointer & touch drag 1:1 along the bar
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (reducedRef.current) return;

    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const localX = Math.max(16, Math.min(rect.width - 16, e.clientX - rect.left));
    const nearest = findNearestMetric(localX);
    if (!nearest) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physRef.current;
    if (p.travelTimer) {
      window.clearTimeout(p.travelTimer);
      p.travelTimer = 0;
    }

    p.dragging = true;
    p.pointerId = e.pointerId;
    p.lastPointerX = localX;
    p.lastPointerT = performance.now();
    p.pointerVel = 0;
    p.cx = localX;
    p.targetCx = localX;
    p.targetW = nearest.width;
    displaySectionRef.current = nearest.id;
    setDisplaySection(nearest.id);
    setLensActive(true);
    paintLens(p.cx, p.w, true, 0);
    startLoop();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.dragging || p.pointerId !== e.pointerId) return;

    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const localX = Math.max(16, Math.min(rect.width - 16, e.clientX - rect.left));
    const now = performance.now();
    const dt = Math.max(0.004, (now - p.lastPointerT) / 1000);
    const vel = (localX - p.lastPointerX) / dt;

    p.pointerVel = p.pointerVel * 0.45 + vel * 0.55;
    p.lastPointerX = localX;
    p.lastPointerT = now;
    p.cx = localX;
    p.targetCx = localX;

    const nearest = findNearestMetric(localX);
    if (nearest) {
      p.targetW = nearest.width;
      if (displaySectionRef.current !== nearest.id) {
        displaySectionRef.current = nearest.id;
        setDisplaySection(nearest.id);
      }
    }
    paintLens(p.cx, p.w, true, p.pointerVel);
    startLoop();
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physRef.current;
    if (!p.dragging || p.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const track = trackRef.current;
    const rect = track?.getBoundingClientRect();
    const localX = rect
      ? Math.max(16, Math.min(rect.width - 16, e.clientX - rect.left))
      : p.cx;
    const nearest = findNearestMetric(localX);

    p.dragging = false;
    p.pointerId = -1;
    p.vx = Math.max(-700, Math.min(700, p.pointerVel * 0.25));

    if (nearest) {
      p.targetCx = nearest.center;
      p.targetW = nearest.width;
      displaySectionRef.current = nearest.id;
      setDisplaySection(nearest.id);
      setScrollSection(nearest.id);
      scrollToSection(nearest.id);
    }

    startLoop();

    if (p.travelTimer) window.clearTimeout(p.travelTimer);
    p.travelTimer = window.setTimeout(() => {
      p.travelTimer = 0;
      if (!p.hovering && !p.dragging) {
        setLensActive(false);
        paintLens(p.cx, p.w, false, 0);
        startLoop();
      }
    }, 340);
  };

  // Hovering a link turns capsule into active lens and glides it there
  const onLinkMouseEnter = (section: NavSection) => {
    if (reducedRef.current) return;
    const p = physRef.current;
    if (p.dragging) return;
    p.calmReturn = false;
    p.hovering = true;
    setLensActive(true);
    moveToSection(section);
  };

  const onTrackMouseLeave = () => {
    const p = physRef.current;
    p.hovering = false;
    if (p.dragging || p.travelTimer) return;
    // Calm, gentle settle back to the active scroll section & quiet flat capsule
    p.calmReturn = true;
    setLensActive(false);
    moveToSection(scrollSection);
  };

  // Plain click sequence
  const onLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    section: NavSection
  ) => {
    e.preventDefault();
    const p = physRef.current;
    setScrollSection(section);
    moveToSection(section);
    scrollToSection(section);

    if (reducedRef.current) return;

    setLensActive(true);
    if (p.travelTimer) window.clearTimeout(p.travelTimer);
    p.travelTimer = window.setTimeout(() => {
      p.travelTimer = 0;
      if (!p.hovering && !p.dragging) {
        setLensActive(false);
        paintLens(p.cx, p.w, false, 0);
        startLoop();
      }
    }, 380);
  };

  // Keyboard focus moves flat capsule ONLY
  const onLinkFocus = (
    e: React.FocusEvent<HTMLAnchorElement>,
    section: NavSection
  ) => {
    if (!e.currentTarget.matches(":focus-visible")) return;
    const p = physRef.current;
    p.hovering = false;
    setLensActive(false);
    moveToSection(section);
  };

  const onLinkBlur = () => {
    const p = physRef.current;
    if (!p.hovering && !p.dragging && !p.travelTimer) {
      moveToSection(scrollSection);
    }
  };

  const applyFilter = Boolean(isActive && supportsSvgFilter && lensFilterMap?.url);

  return (
    <div
      ref={trackRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onMouseLeave={onTrackMouseLeave}
      className="relative z-10 hidden h-[40px] select-none items-center touch-none md:flex"
      style={{ overflow: "visible" }}
    >
      {/* 3-pass RGB chromatic aberration SVG filter (scales 40, 36, 32) matched 1:1 to lens window */}
      {applyFilter && lensFilterMap ? (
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
                href={lensFilterMap.url}
                x="0"
                y="0"
                width={lensFilterMap.w}
                height={lensFilterMap.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              {/* Red pass: scale 40 */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="40"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="rChan"
              />
              {/* Green pass: scale 36 */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="36"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gChan"
              />
              {/* Blue pass: scale 32 */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="32"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="bChan"
              />
              {/* Recombine RGB channels */}
              <feComposite
                in="rChan"
                in2="gChan"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="1"
                k4="0"
                result="rg"
              />
              <feComposite
                in="rg"
                in2="bChan"
                operator="arithmetic"
                k1="0"
                k2="1"
                k3="1"
                k4="0"
              />
            </filter>
          </defs>
        </svg>
      ) : null}

      {/* Real interactive links (cut out strictly under active lens so zero ghosting occurs) */}
      <div
        ref={realRowRef}
        className="nav-real-links relative z-10 flex items-center gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isCurrent = scrollSection === item.id;
          return (
            <a
              key={item.id}
              ref={(node) => {
                linkElsRef.current[item.id] = node;
              }}
              href={item.href}
              aria-current={isCurrent ? "location" : undefined}
              onMouseEnter={() => onLinkMouseEnter(item.id)}
              onClick={(e) => onLinkClick(e, item.id)}
              onFocus={(e) => onLinkFocus(e, item.id)}
              onBlur={onLinkBlur}
              draggable={false}
              className={`relative z-10 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-150 ${
                displaySection === item.id
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink)]"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </div>

      {/* The Liquid Lens / Rest Capsule */}
      <div
        ref={lensRef}
        aria-hidden="true"
        data-nav-lens={isActive ? "active" : "rest"}
        className="nav-liquid-lens pointer-events-none absolute top-1/2 left-0 overflow-hidden rounded-full"
      >
        {/* Filter viewport sized 1:1 to the lens window so the rim displacement map aligns pixel-for-pixel */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            opacity: isActive ? 1 : 0,
            transition: isActive ? "opacity 160ms ease" : "opacity 240ms ease",
            filter: applyFilter ? `url(#${filterId})` : undefined,
          }}
        >
          <div
            ref={cloneRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => (
              <span
                key={`clone-${item.id}`}
                className="rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]"
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
