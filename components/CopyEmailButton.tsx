"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";
import { LINKS } from "./data";

function copyViaTextarea(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerCopiedState = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleCopy = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(LINKS.email);
        triggerCopiedState();
        return;
      } catch {
        // Fall through to synchronous textarea fallback
      }
    }
    if (copyViaTextarea(LINKS.email)) {
      triggerCopiedState();
    }
  };

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        data-cursor="magnetic"
        aria-label={copied ? "Email copied" : `Copy ${LINKS.email}`}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] uppercase tracking-[0.14em] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] ${
          copied
            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
            : "border-[var(--line-strong)] bg-[var(--card-2)] text-[var(--muted)] hover:border-[var(--muted)] hover:text-[var(--ink)]"
        }`}
      >
        {copied ? (
          <CheckIcon className="h-3 w-3 text-[var(--accent)]" />
        ) : (
          <CopyIcon className="h-3 w-3" />
        )}
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard." : ""}
      </span>
    </span>
  );
}
