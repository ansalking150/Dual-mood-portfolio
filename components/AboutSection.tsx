import { Reveal } from "./MotionPrimitives";
import { CREDENTIALS, STACK_COLUMNS } from "./data";

export function AboutSection() {
  return (
    <>
      {/* 03. About */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="site-container relative z-10 scroll-mt-4 pt-[108px] md:pt-[132px]"
      >
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[11px] tracking-[0.18em] text-[var(--accent)]">
                03
              </span>
              <h2
                id="about-heading"
                className="font-heading text-[13px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]"
              >
                ABOUT
              </h2>
            </div>
            <p className="max-w-[380px] text-[13.5px] leading-[1.55] text-[var(--muted)] md:text-right">
              React and Next.js, mostly. Arabic-first layouts are home turf.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-[64px]">
          {/* Bio paragraphs */}
          <div className="space-y-5 text-[16px] font-light leading-[1.7] text-[var(--ink-2)]">
            <Reveal delayIndex={0}>
              <p>
                I&apos;m Anas, a front-end developer in Alexandria. Over the
                past two years I&apos;ve built and shipped production websites
                for businesses, including{" "}
                <strong className="font-medium text-[var(--ink)]">
                  GlobalTex
                </strong>{" "}
                and{" "}
                <strong className="font-medium text-[var(--ink)]">
                  Hegazy Tex
                </strong>
                , and I currently maintain the web presence for{" "}
                <strong className="font-medium text-[var(--ink)]">
                  PX Store
                </strong>{" "}
                on a monthly basis.
              </p>
            </Reveal>

            <Reveal delayIndex={1}>
              <p>
                I also build{" "}
                <strong className="font-medium text-[var(--ink)]">
                  Next.js systems
                </strong>{" "}
                for an academy where I teach front-end, and I did the UI and
                front-end for{" "}
                <strong className="font-medium text-[var(--ink)]">
                  Tareeq
                </strong>
                , an accessibility map built with a team.
              </p>
            </Reveal>

            <Reveal delayIndex={2}>
              <p>
                I&apos;m finishing secondary school, so I take freelance and
                part-time work, remote, evenings Cairo time. I&apos;d rather
                ship something small and finished than something big and
                half-alive.
              </p>
            </Reveal>
          </div>

          {/* Three-column stack table (stays solid) */}
          <Reveal delayIndex={1}>
            <div className="grid grid-cols-1 border-t border-b border-[var(--line)] sm:grid-cols-3 sm:divide-x sm:divide-[var(--line)]">
              {STACK_COLUMNS.map((col, colIdx) => (
                <div
                  key={col.heading}
                  className={
                    colIdx > 0
                      ? "border-t border-[var(--line)] sm:border-t-0"
                      : undefined
                  }
                >
                  <div className="px-4 py-4 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    {col.heading}
                  </div>
                  <ul>
                    {col.items.map((item) => (
                      <li
                        key={item}
                        className="border-t border-[var(--line)] px-4 py-3.5 text-[14px] text-[var(--ink)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04. Also on record */}
      <section
        aria-labelledby="record-heading"
        className="site-container relative z-10 pt-[108px] md:pt-[132px]"
      >
        <Reveal>
          <div className="mb-8 flex items-baseline gap-3">
            <span className="font-mono text-[11px] tracking-[0.18em] text-[var(--accent)]">
              04
            </span>
            <h2
              id="record-heading"
              className="font-heading text-[13px] font-medium uppercase tracking-[0.18em] text-[var(--ink)]"
            >
              ALSO ON RECORD
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CREDENTIALS.map((cred, idx) => (
            <Reveal key={`${cred.issuer}-${cred.title}`} delayIndex={idx}>
              <div
                data-cursor="surface"
                className="h-full rounded-[16px] border border-[var(--line)] bg-[var(--card)] px-5 py-5"
              >
                <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {cred.issuer}
                </p>
                <h3 className="mt-2.5 font-heading text-[15px] font-medium tracking-[-0.01em] text-[var(--ink)]">
                  {cred.title}
                </h3>
                <p className="mt-1 text-[12.5px] text-[var(--muted)]">
                  {cred.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
