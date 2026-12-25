"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LockIcon } from "./Icons";

interface BrowserFrameProps {
  domain: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  priority?: boolean;
}

export function BrowserFrame({
  domain,
  image,
  imageAlt,
  featured = false,
  priority = false,
}: BrowserFrameProps) {
  const [failed, setFailed] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Compute exact GPU translateY travel distance for tall full-page screenshots
  const updatePanDistance = useCallback(() => {
    const vp = viewportRef.current;
    const img = imgRef.current;
    if (!vp || !img || !img.naturalWidth || !img.naturalHeight) return;
    const vpWidth = vp.clientWidth;
    const vpHeight = vp.clientHeight;
    if (!vpWidth || !vpHeight) return;

    const renderedHeight = (img.naturalHeight / img.naturalWidth) * vpWidth;
    const travel = Math.min(0, Math.round(vpHeight - renderedHeight));
    img.style.setProperty("--pan-y", `${travel}px`);
  }, []);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    updatePanDistance();
    const ro = new ResizeObserver(() => updatePanDistance());
    ro.observe(vp);
    return () => ro.disconnect();
  }, [updatePanDistance]);

  return (
    <div
      className={`overflow-hidden border border-[var(--line)] bg-[var(--frame-bg)] ${
        featured ? "rounded-[16px]" : "rounded-[14px]"
      }`}
      style={{ boxShadow: "var(--frame-shadow)" }}
    >
      {/* Browser chrome bar */}
      <div
        className={`grid grid-cols-[1fr_auto_1fr] items-center border-b border-[var(--line)] bg-[var(--chrome)] ${
          featured ? "h-[38px] px-3.5 sm:px-4" : "h-[32px] px-3"
        }`}
      >
        {/* Window dots */}
        <div
          aria-hidden="true"
          className={`flex items-center ${featured ? "gap-[6px]" : "gap-[5px]"}`}
        >
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className={`rounded-full ${
                featured ? "h-[9px] w-[9px]" : "h-[7px] w-[7px]"
              }`}
              style={{ backgroundColor: "var(--chrome-dot)" }}
            />
          ))}
        </div>

        {/* Centered URL pill */}
        <div
          className={`inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-soft)] font-mono text-[var(--muted)] ${
            featured
              ? "px-3.5 py-[3px] text-[10.5px]"
              : "px-2.5 py-[2px] text-[9.5px]"
          }`}
        >
          <LockIcon
            className={`shrink-0 opacity-75 ${
              featured ? "h-[10px] w-[10px]" : "h-[9px] w-[9px]"
            }`}
          />
          <span className="truncate">{domain}</span>
        </div>

        {/* Optional LIVE indicator on featured card */}
        <div className="flex justify-end">
          {featured ? (
            <span
              className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] sm:inline-flex"
              style={{ color: "var(--live-ink)" }}
            >
              <span
                aria-hidden="true"
                className="h-[5px] w-[5px] rounded-full bg-[var(--accent)]"
              />
              <span>LIVE</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* 16:10 screenshot viewport — pans smoothly top-to-bottom on card hover/focus */}
      <div
        ref={viewportRef}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-soft)]"
      >
        {failed ? (
          <div className="flex h-full w-full items-center justify-center bg-[var(--bg-soft)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              {domain}
            </span>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={image}
            alt={imageAlt}
            width={1440}
            height={900}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : "auto"}
            onLoad={updatePanDistance}
            onError={() => setFailed(true)}
            className="preview-pan-img block min-h-full w-full h-auto object-cover object-top select-none"
          />
        )}
      </div>
    </div>
  );
}
