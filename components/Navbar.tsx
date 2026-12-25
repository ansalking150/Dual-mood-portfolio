"use client";

import { useEffect, useRef, useState } from "react";
import { GitHubIcon, LinkedInIcon, MoonIcon, SunIcon } from "./Icons";
import { LINKS } from "./data";

type Theme = "dark" | "light";

export function Navbar() {
  const [theme, setTheme] = useState<Theme>("dark");
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    }

    // Respect prefers-color-scheme changes only when the user has never chosen
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onSchemeChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem("theme")) return;
      } catch {
        // Ignore storage restrictions
      }
      const next: Theme = e.matches ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      setTheme(next);
    };
    mq.addEventListener("change", onSchemeChange);

    // Smoothly transition nav backdrop blur from 12px to 28px across first 120px of scroll
    let rafId = 0;
    const updateBlur = () => {
      rafId = 0;
      const el = navRef.current;
      if (!el) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / 120));
      const blurPx = 12 + progress * 16;
      el.style.setProperty("--nav-blur", `${blurPx.toFixed(1)}px`);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateBlur);
      }
    };

    updateBlur();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      mq.removeEventListener("change", onSchemeChange);
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const applyTheme = (next: Theme) => {
    if (next === theme) return;
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.setAttribute("data-theme", next);
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage restrictions
    }
    window.setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 220);
  };

  return (
    <>
      {/* Fixed 2px accent line across the very top edge */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-[var(--accent)]"
      />

      <header className="fixed top-[22px] left-0 right-0 z-50 flex justify-center px-3 sm:px-[28px] pointer-events-none">
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="pointer-events-auto flex h-[62px] w-full max-w-[1240px] items-center justify-between rounded-full border border-[var(--glass-line)] px-4 sm:px-6"
          style={{
            backgroundColor: "var(--glass)",
            backdropFilter: "blur(var(--nav-blur, 12px)) saturate(180%)",
            WebkitBackdropFilter: "blur(var(--nav-blur, 12px)) saturate(180%)",
            boxShadow:
              "inset 0 1px 0 var(--nav-inset), var(--nav-shadow)",
          }}
        >
          {/* Left: Accent dot + wordmark + divider + role */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <a
              href="#top"
              className="flex items-center gap-2.5 rounded-full py-1 focus-visible:outline-offset-4"
            >
              <span
                aria-hidden="true"
                className="h-[9px] w-[9px] shrink-0 rounded-full bg-[var(--accent)]"
                style={{ boxShadow: "var(--dot-glow)" }}
              />
              <span className="font-heading text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)] whitespace-nowrap">
                Anas Ahmed
              </span>
            </a>

            <span
              aria-hidden="true"
              className="hidden sm:block h-4 w-px bg-[var(--line-strong)]"
            />
            <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)] whitespace-nowrap">
              FRONT-END
            </span>
          </div>

          {/* Center: Section links */}
          <div className="hidden md:flex items-center gap-7">
            <a
              href="#work"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)] rounded-sm py-1"
            >
              WORK
            </a>
            <a
              href="#about"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)] rounded-sm py-1"
            >
              ABOUT
            </a>
            <a
              href="#contact"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)] rounded-sm py-1"
            >
              CONTACT
            </a>
          </div>

          {/* Right: Social icons + Theme toggle + Availability pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener"
              aria-label="GitHub profile"
              title="GitHub"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-2)] transition-colors duration-150 hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>

            <a
              href={LINKS.linkedin}
              target="_blank"
              rel="noopener"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-2)] transition-colors duration-150 hover:bg-[var(--accent-soft)] hover:text-[var(--ink)]"
            >
              <LinkedInIcon className="h-4 w-4" />
            </a>

            {/* Segmented theme toggle: 30x26 each */}
            <div
              role="group"
              aria-label="Theme switcher"
              className="ml-0.5 inline-flex items-center rounded-full border border-[var(--line)] p-[3px]"
              style={{ backgroundColor: "var(--toggle-track)" }}
            >
              <button
                type="button"
                onClick={() => applyTheme("light")}
                aria-label="Switch to light mode"
                aria-pressed={theme === "light"}
                title="Light mode"
                className={`flex h-[26px] w-[30px] items-center justify-center rounded-full transition-colors duration-150 ${
                  theme === "light"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-2)]"
                }`}
                style={
                  theme === "light"
                    ? {
                        backgroundColor: "var(--toggle-active-bg)",
                        boxShadow: "var(--toggle-active-shadow)",
                      }
                    : undefined
                }
              >
                <SunIcon className="h-[13px] w-[13px]" />
              </button>

              <button
                type="button"
                onClick={() => applyTheme("dark")}
                aria-label="Switch to dark mode"
                aria-pressed={theme === "dark"}
                title="Dark mode"
                className={`flex h-[26px] w-[30px] items-center justify-center rounded-full transition-colors duration-150 ${
                  theme === "dark"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-2)]"
                }`}
                style={
                  theme === "dark"
                    ? {
                        backgroundColor: "var(--toggle-active-bg)",
                        boxShadow: "var(--toggle-active-shadow)",
                      }
                    : undefined
                }
              >
                <MoonIcon className="h-[13px] w-[13px]" />
              </button>
            </div>

            {/* Availability pill */}
            <a
              href="#contact"
              className="hidden lg:inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink)] transition-colors duration-150 hover:border-[var(--line-strong)]"
              style={{ backgroundColor: "var(--open-pill-bg)" }}
            >
              <span
                aria-hidden="true"
                className="relative flex h-[7px] w-[7px] items-center justify-center"
              >
                <span className="availability-pulse absolute inset-0 rounded-full bg-[var(--accent)]" />
                <span className="relative h-[6px] w-[6px] rounded-full bg-[var(--accent)]" />
              </span>
              <span>OPEN TO WORK</span>
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}
