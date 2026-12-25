import { BrowserFrame } from "./BrowserFrame";
import { ArrowUpRightIcon } from "./Icons";
import { LiquidGlass } from "./LiquidGlass";
import { Reveal } from "./MotionPrimitives";
import { FEATURED_PROJECT, GRID_PROJECTS } from "./data";

export function WorkSection() {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="site-container relative z-10 scroll-mt-4 pt-[108px] md:pt-[132px]"
    >
      {/* Section Header */}
      <Reveal>
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[var(--accent)]">
              01
            </span>
            <h2
              id="work-heading"
              className="font-heading text-[13px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]"
            >
              SELECTED WORK
            </h2>
          </div>
          <p className="max-w-[380px] text-[13.5px] leading-[1.55] text-[var(--muted)] md:text-right">
            Four projects, chosen because they are live and people use them. The
            rest are below.
          </p>
        </div>
      </Reveal>

      {/* Featured Project: Tareeq (solid card; Liquid Glass arrow button) */}
      <Reveal delayIndex={1}>
        <a
          href={FEATURED_PROJECT.url}
          target="_blank"
          rel="noopener"
          data-cursor="card"
          className="work-card group block rounded-[26px] border border-[var(--line)] bg-[var(--card)] p-[14px]"
        >
          <BrowserFrame
            domain={FEATURED_PROJECT.domain}
            image={FEATURED_PROJECT.image}
            imageAlt={FEATURED_PROJECT.imageAlt}
            featured
            priority
          />

          <div className="px-3 pt-7 pb-4 sm:px-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                  {FEATURED_PROJECT.kicker}
                </p>
                <h3 className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-heading text-[27px] font-semibold tracking-[-0.025em] text-[var(--ink)]">
                  <span>{FEATURED_PROJECT.title}</span>
                  {FEATURED_PROJECT.arabicTitle ? (
                    <span
                      lang="ar"
                      dir="rtl"
                      className="font-arabic text-[23px] font-normal text-[var(--ink-2)]"
                    >
                      {FEATURED_PROJECT.arabicTitle}
                    </span>
                  ) : null}
                </h3>
              </div>

              <LiquidGlass
                as="span"
                variant="control"
                radius={999}
                bezelWidth={12}
                refractionScale={26}
                aria-hidden="true"
                data-cursor="magnetic"
                className="flex h-[46px] w-[46px] shrink-0 items-center justify-center text-[var(--ink-2)] transition-colors duration-150"
              >
                <ArrowUpRightIcon className="relative z-10 h-[17px] w-[17px]" />
              </LiquidGlass>
            </div>

            <p className="mt-3 max-w-[660px] text-[15px] leading-[1.65] text-[var(--muted)]">
              {FEATURED_PROJECT.description}
            </p>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Project tags">
              {FEATURED_PROJECT.chips.map((chip) => (
                <li
                  key={chip}
                  data-cursor="magnetic"
                  className="rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em]"
                  style={{
                    backgroundColor: "var(--chip-bg)",
                    borderColor: "var(--chip-border)",
                    color: "var(--chip-ink)",
                  }}
                >
                  {chip}
                </li>
              ))}
            </ul>
          </div>
        </a>
      </Reveal>

      {/* Three-column grid (1 col below 1100px; solid cards, Liquid Glass arrow buttons) */}
      <div className="mt-5 grid grid-cols-1 gap-5 min-[1100px]:grid-cols-3">
        {GRID_PROJECTS.map((project, idx) => (
          <Reveal key={project.id} delayIndex={idx} className="h-full">
            <a
              href={project.url}
              target="_blank"
              rel="noopener"
              data-cursor="card"
              className="work-card group flex h-full flex-col rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-[12px]"
            >
              <BrowserFrame
                domain={project.domain}
                image={project.image}
                imageAlt={project.imageAlt}
              />

              <div className="flex flex-1 flex-col px-2.5 pt-5 pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                      {project.kicker}
                    </p>
                    <h3 className="mt-1.5 font-heading text-[20px] font-semibold tracking-[-0.025em] text-[var(--ink)]">
                      {project.title}
                    </h3>
                  </div>

                  <LiquidGlass
                    as="span"
                    variant="control"
                    radius={999}
                    bezelWidth={10}
                    refractionScale={24}
                    aria-hidden="true"
                    data-cursor="magnetic"
                    className="flex h-[38px] w-[38px] shrink-0 items-center justify-center text-[var(--ink-2)] transition-colors duration-150"
                  >
                    <ArrowUpRightIcon className="relative z-10 h-[15px] w-[15px]" />
                  </LiquidGlass>
                </div>

                <p className="mt-3 text-[13.5px] leading-[1.58] text-[var(--muted)]">
                  {project.description}
                </p>

                <ul
                  className="mt-auto flex flex-wrap gap-1.5 pt-5"
                  aria-label={`${project.title} tags`}
                >
                  {project.chips.map((chip) => (
                    <li
                      key={chip}
                      data-cursor="magnetic"
                      className="rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.13em]"
                      style={{
                        backgroundColor: "var(--chip-bg)",
                        borderColor: "var(--chip-border)",
                        color: "var(--chip-ink)",
                      }}
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
