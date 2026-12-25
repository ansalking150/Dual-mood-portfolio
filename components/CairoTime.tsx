"use client";

import { useEffect, useState } from "react";

function formatCairoTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

/**
 * Displays UTC+2 · Cairo, then appends live Africa/Cairo time after mount
 * (updating on every minute tick) to prevent SSR/hydration mismatches.
 */
export function CairoTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    setTime(formatCairoTime());

    let intervalId: number | undefined;
    const msUntilNextMinute = 60_000 - (Date.now() % 60_000) + 50;
    const timeoutId = window.setTimeout(() => {
      setTime(formatCairoTime());
      intervalId = window.setInterval(() => {
        setTime(formatCairoTime());
      }, 60_000);
    }, msUntilNextMinute);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <span>UTC+2 · Cairo</span>
      {time ? (
        <>
          <span aria-hidden="true" className="text-[var(--muted)]">
            ·
          </span>
          <span className="font-mono text-[12px] text-[var(--ink-2)]">
            {time}
          </span>
        </>
      ) : null}
    </span>
  );
}
