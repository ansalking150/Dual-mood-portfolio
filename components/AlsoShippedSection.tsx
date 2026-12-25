import { Reveal } from "./MotionPrimitives";

export function AlsoShippedSection() {
  return (
    <section
      aria-labelledby="shipped-heading"
      className="site-container relative z-10 pt-[108px] md:pt-[132px]"
    >
      <Reveal>
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[var(--accent)]">
              02
            </span>
            <h2
              id="shipped-heading"
              className="font-heading text-[13px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]"
            >
              ALSO SHIPPED
            </h2>
          </div>
          <p className="max-w-[380px] text-[13.5px] leading-[1.55] text-[var(--muted)] md:text-right">
            Running work and internal systems. Less photogenic, still in use
            every day.
          </p>
        </div>
      </Reveal>

      <div className="border-t border-[var(--line)]">
        <Reveal delayIndex={0}>
          <div
            data-cursor="surface"
            className="grid grid-cols-1 items-start gap-2.5 rounded-[14px] border-b border-[var(--line)] px-3 py-[26px] transition-colors duration-150 hover:bg-[var(--accent-soft)] md:grid-cols-[56px_minmax(220px,0.85fr)_1fr_auto] md:items-center md:gap-6"
          >
            <span className="font-mono text-[10.5px] tracking-[0.16em] text-[var(--muted)]">
              01
            </span>
            <h3 className="font-heading text-[18px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Code Systems / Academy
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--muted)]">
              Management system for an academy: courses, attendance and fees.
            </p>
            <div className="pt-1 md:justify-self-end md:pt-0">
              <span className="inline-block rounded-full border border-[var(--line)] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-2)]">
                NEXT.JS
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delayIndex={1}>
          <div
            data-cursor="surface"
            className="grid grid-cols-1 items-start gap-2.5 rounded-[14px] border-b border-[var(--line)] px-3 py-[26px] transition-colors duration-150 hover:bg-[var(--accent-soft)] md:grid-cols-[56px_minmax(220px,0.85fr)_1fr_auto] md:items-center md:gap-6"
          >
            <span className="font-mono text-[10.5px] tracking-[0.16em] text-[var(--muted)]">
              02
            </span>
            <h3 className="font-heading text-[18px] font-medium tracking-[-0.02em] text-[var(--ink)]">
              Code Systems / Fields
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--muted)]">
              Booking and management for sports fields (
              <span lang="ar" dir="rtl" className="font-arabic text-[var(--ink-2)]">
                ملاعب
              </span>
              ), same stack, same client.
            </p>
            <div className="pt-1 md:justify-self-end md:pt-0">
              <span className="inline-block rounded-full border border-[var(--line)] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--ink-2)]">
                NEXT.JS
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
