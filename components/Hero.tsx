import { AmbientBackdrop } from "./AmbientBackdrop";
import { CairoTime } from "./CairoTime";
import { ArrowRightIcon } from "./Icons";
import { LiquidGlass } from "./LiquidGlass";
import { HeroItem } from "./MotionPrimitives";
import { LINKS, TICKER_ITEMS } from "./data";

export function Hero() {
  return (
    <section
      id="top"
      className="relative z-10 pt-[128px] md:pt-[186px]"
    >
      {/* Drifting soft blobs + 1px/24px dot grid behind Hero for Liquid Glass to refract */}
      <AmbientBackdrop placement="hero" />

      <div className="site-container relative z-10">
        <div className="relative grid grid-cols-1 items-end gap-12 lg:grid-cols-[1.32fr_0.68fr] lg:gap-[56px]">
          {/* Left column */}
          <div>
            <HeroItem index={0}>
              <div className="flex items-center gap-3 sm:gap-3.5">
                <span
                  aria-hidden="true"
                  className="h-px w-[22px] shrink-0 bg-[var(--line-strong)] sm:w-[34px]"
                />
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)] sm:text-[10.5px] sm:tracking-[0.2em]">
                  FRONT-END DEVELOPER · ALEXANDRIA, EGYPT
                </p>
              </div>
            </HeroItem>

            <HeroItem index={1}>
              <h1 className="mt-6 font-heading text-[clamp(48px,6.6vw,94px)] font-semibold leading-[0.94] tracking-[-0.045em]">
                <span className="block text-[var(--ink)]">Interfaces</span>
                <span className="block whitespace-nowrap">
                  <span className="text-[var(--muted)]">that hold </span>
                  <span className="text-[var(--ink)]">up</span>
                  <span className="text-[var(--accent)]">.</span>
                </span>
              </h1>
            </HeroItem>

            <HeroItem index={2}>
              <p className="mt-7 max-w-[540px] text-[16.5px] font-light leading-[1.62] text-[var(--ink-2)]">
                I build for the web in{" "}
                <strong className="font-medium text-[var(--ink)]">React</strong>{" "}
                and{" "}
                <strong className="font-medium text-[var(--ink)]">
                  Next.js
                </strong>
                . Two years of production work for real businesses: uniform
                manufacturers, a private academy, and an accessibility map of my
                own city.
              </p>
            </HeroItem>

            <HeroItem index={3}>
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <a
                  href="#work"
                  data-cursor="magnetic"
                  className="btn-primary inline-flex h-[52px] items-center gap-2.5 rounded-full bg-[var(--accent)] px-7 text-[14.5px] font-medium text-[var(--accent-ink)] transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-[1px]"
                >
                  <span>View work</span>
                  <ArrowRightIcon className="h-[15px] w-[15px]" />
                </a>

                <a
                  href={LINKS.mailto}
                  data-cursor="magnetic"
                  className="inline-flex h-[52px] items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-7 text-[14.5px] font-medium text-[var(--ink)] transition-[transform,border-color,background-color] duration-150 hover:-translate-y-[1px] hover:border-[var(--muted)]"
                >
                  Email me
                </a>
              </div>
            </HeroItem>
          </div>

          {/* Right column: CURRENTLY + Liquid Glass status card */}
          <HeroItem index={3} className="w-full">
            <div className="lg:text-right">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                CURRENTLY
              </p>
              <p className="mt-2 max-w-[320px] text-[13.5px] leading-[1.58] text-[var(--ink-2)] lg:ml-auto">
                Teaching front-end at an academy, and keeping PX Store&apos;s
                site running month to month.
              </p>
            </div>

            <LiquidGlass
              variant="default"
              radius={22}
              refractionScale={35}
              className="mt-6 overflow-hidden"
            >
              <dl className="relative z-10 divide-y divide-[var(--line)]">
                <div className="flex items-center justify-between gap-4 px-6 py-[15px]">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    BASED IN
                  </dt>
                  <dd className="text-right text-[13.5px] text-[var(--ink)]">
                    Alexandria, Egypt
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 px-6 py-[15px]">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    TIMEZONE
                  </dt>
                  <dd className="text-right text-[13.5px] text-[var(--ink)]">
                    <CairoTime />
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 px-6 py-[15px]">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    FOCUS
                  </dt>
                  <dd className="text-right text-[13.5px] text-[var(--ink)]">
                    React · Next.js · UI
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 px-6 py-[15px]">
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    STATUS
                  </dt>
                  <dd className="inline-flex items-center gap-2 text-right text-[13.5px] text-[var(--ink)]">
                    <span
                      aria-hidden="true"
                      className="h-[6px] w-[6px] shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    <span>Freelance &amp; part-time</span>
                  </dd>
                </div>
              </dl>
            </LiquidGlass>
          </HeroItem>
        </div>

        {/* Full-container seamless Ticker spanning under both hero columns */}
        <div
          aria-label="Core skills and tools"
          className="ticker-mask mt-[76px] w-full overflow-hidden border-y border-[var(--line)] py-[18px]"
        >
          <div className="ticker-track">
            <div className="flex shrink-0 items-center">
              {TICKER_ITEMS.map((item) => (
                <span
                  key={`a1-${item}`}
                  className="inline-flex items-center whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--muted)]"
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className="mx-7 h-[3px] w-[3px] rounded-full bg-[var(--muted)] opacity-55"
                  />
                </span>
              ))}
              {TICKER_ITEMS.map((item) => (
                <span
                  key={`a2-${item}`}
                  aria-hidden="true"
                  className="inline-flex items-center whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--muted)]"
                >
                  <span>{item}</span>
                  <span className="mx-7 h-[3px] w-[3px] rounded-full bg-[var(--muted)] opacity-55" />
                </span>
              ))}
            </div>

            <div aria-hidden="true" className="flex shrink-0 items-center">
              {[0, 1].map((rep) =>
                TICKER_ITEMS.map((item) => (
                  <span
                    key={`b${rep}-${item}`}
                    className="inline-flex items-center whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--muted)]"
                  >
                    <span>{item}</span>
                    <span className="mx-7 h-[3px] w-[3px] rounded-full bg-[var(--muted)] opacity-55" />
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
