"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { GitHubIcon, LinkedInIcon, MoonIcon, SunIcon } from "./Icons";
import { LiquidGlass } from "./LiquidGlass";
import { NavLiquidLens } from "./NavLiquidLens";
import { LINKS } from "./data";

type Theme = "dark" | "light";

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function Navbar() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [lensActive, setLensActive] = useState(false);

  // Sync theme on mount + respect prefers-color-scheme only when user never chose
  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    }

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
    return () => mq.removeEventListener("change", onSchemeChange);
  }, []);

  // View Transitions circular reveal from the toggle (450ms) with colour-fade fallback
  const applyTheme = (
    next: Theme,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (next === theme) return;
    const root = document.documentElement;

    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage restrictions
    }

    const doc = document as DocumentWithViewTransition;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!doc.startViewTransition || prefersReduced) {
      if (!prefersReduced) {
        root.classList.add("theme-transition");
      }
      root.setAttribute("data-theme", next);
      setTheme(next);
      if (!prefersReduced) {
        window.setTimeout(() => {
          root.classList.remove("theme-transition");
        }, 220);
      }
      return;
    }

    const btnRect = event.currentTarget.getBoundingClientRect();
    const x = btnRect.left + btnRect.width * 0.5;
    const y = btnRect.top + btnRect.height * 0.5;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        root.setAttribute("data-theme", next);
        setTheme(next);
      });
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 450,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Gracefully ignore aborted transition
      });
  };

  return (
    <>
      {/* Fixed 2px accent line across the very top edge */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-[var(--accent)]"
      />

      {/* Uses the EXACT same .site-container as every section on the page */}
      <header className="pointer-events-none fixed top-[22px] left-0 right-0 z-50">
        <div className="site-container">
          <div
            className="nav-scale-shell"
            data-lens-active={lensActive ? "true" : "false"}
          >
            <LiquidGlass
              as="nav"
              variant="nav"
              radius={999}
              refractionScale={35}
              aria-label="Primary navigation"
              className="pointer-events-auto flex h-[62px] w-full items-center justify-between overflow-visible px-4 sm:px-6"
            >
              {/* Left: Accent dot + wordmark + divider + role */}
              <div className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-3">
                <a
                  href="#top"
                  className="flex items-center gap-2.5 rounded-full py-1 focus-visible:outline-offset-4"
                >
                  <span
                    aria-hidden="true"
                    className="h-[9px] w-[9px] shrink-0 rounded-full bg-[var(--accent)]"
                    style={{ boxShadow: "var(--dot-glow)" }}
                  />
                  <span className="whitespace-nowrap font-heading text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                    Anas Ahmed
                  </span>
                </a>

                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-[var(--line-strong)] sm:block"
                />
                <span className="hidden whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-2)] sm:inline">
                  FRONT-END
                </span>
              </div>

              {/* Center: iOS 26 Nav Liquid Lens (Section 2A) */}
              <NavLiquidLens onLensActiveChange={setLensActive} />

              {/* Right: Social icons + Liquid Glass Theme toggle + Availability pill */}
              <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5">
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

                {/* Liquid Glass segmented theme toggle: 30x26 each */}
                <LiquidGlass
                  variant="default"
                  radius={999}
                  refraction={false}
                  role="group"
                  aria-label="Theme switcher"
                  className="ml-0.5 inline-flex items-center p-[3px]"
                >
                  <button
                    type="button"
                    onClick={(e) => applyTheme("light", e)}
                    aria-label="Switch to light mode"
                    aria-pressed={theme === "light"}
                    title="Light mode"
                    className={`relative z-10 flex h-[26px] w-[30px] items-center justify-center rounded-full transition-colors duration-150 ${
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
                    onClick={(e) => applyTheme("dark", e)}
                    aria-label="Switch to dark mode"
                    aria-pressed={theme === "dark"}
                    title="Dark mode"
                    className={`relative z-10 flex h-[26px] w-[30px] items-center justify-center rounded-full transition-colors duration-150 ${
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
                </LiquidGlass>

                {/* Availability pill */}
                <a
                  href="#contact"
                  className="hidden items-center gap-2.5 rounded-full border border-[var(--line)] px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink)] transition-colors duration-150 hover:border-[var(--line-strong)] lg:inline-flex"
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
            </LiquidGlass>
          </div>
        </div>
      </header>
    </>
  );
}
