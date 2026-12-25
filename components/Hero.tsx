import { ArrowRightIcon } from "./Icons";
import { HeroItem } from "./MotionPrimitives";
import { LINKS, TICKER_ITEMS } from "./data";

const STATUS_ROWS = [
  { label: "BASED IN", value: "Alexandria, Egypt" },
  { label: "TIMEZONE", value: "UTC+2 · Cairo" },
  { label: "FOCUS", value: "React · Next.js · UI" },
] as const;

export function Hero() {
  return (
    <section
      id="top"
      className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-[40px] pt-[128px] md:pt-[186px]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.32fr_0.68fr] items-end gap-12 lg:gap-[56px]">
        {/* Left column */}
        <div>
          <HeroItem index={0}>
            <div className="flex items-center gap-3 sm:gap-3.5">
              <span
                aria-hidden="true"
                className="h-px w-[22px] sm:w-[34px] shrink-0 bg-[var(--line-strong)]"
              />
              <p className="font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[var(--muted)]">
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
              <strong className="font-medium text-[var(--ink)]">Next.js</strong>
              . Two years of production work for real businesses: uniform
              manufacturers, a private academy, and an accessibility map of my
              own city.
            </p>
          </HeroItem>

          <HeroItem index={3}>
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#work"
                className="btn-primary inline-flex h-[52px] items-center gap-2.5 rounded-full bg-[var(--accent)] px-7 text-[14.5px] font-medium text-[var(--accent-ink)] transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-[1px]"
              >
                <span>View work</span>
                <ArrowRightIcon className="h-[15px] w-[15px]" />
              </a>

              <a
                href={LINKS.mailto}
                className="inline-flex h-[52px] items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-7 text-[14.5px] font-medium text-[var(--ink)] transition-[transform,border-color,background-color] duration-150 hover:-translate-y-[1px] hover:border-[var(--muted)]"
              >
                Email me
              </a>
            </div>
          </HeroItem>
        </div>

        {/* Right column: CURRENTLY + glass status card */}
        <HeroItem index={3} className="w-full">
          <div className="lg:text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
              CURRENTLY
            </p>
            <p className="mt-2 max-w-[320px] text-[13.5px] leading-[1.58] text-[var(--ink-2)] lg:ml-auto">
              Teaching front-end at an academy, and keeping PX Store&apos;s site
              running month to month.
            </p>
          </div>

          <div
            className="relative mt-6 overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--card)]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            {/* 1px specular line across the top at 12% inset from each side */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-[12%] right-[12%] h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, var(--specular), transparent)",
              }}
            />

            <dl className="divide-y divide-[var(--line)]">
              {STATUS_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 px-6 py-[15px]"
                >
                  <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    {row.label}
                  </dt>
                  <dd className="text-right text-[13.5px] text-[var(--ink)]">
                    {row.value}
                  </dd>
                </div>
              ))}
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
          </div>
        </HeroItem>
      </div>

      {/* Ticker */}
      <div
        aria-label="Core skills and tools"
        className="mt-[76px] border-y border-[var(--line)] py-[18px] overflow-hidden ticker-mask"
      >
        <div className="ticker-track">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {TICKER_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--muted)] whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span
                    aria-hidden="true"
                    className="mx-7 h-[3px] w-[3px] rounded-full bg-[var(--muted)] opacity-55"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
