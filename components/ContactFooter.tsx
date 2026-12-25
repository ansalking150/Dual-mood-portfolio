import { ArrowUpRightIcon } from "./Icons";
import { Reveal } from "./MotionPrimitives";
import { LINKS } from "./data";

export function ContactFooter() {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-[40px] pt-[108px] md:pt-[132px]"
      >
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[32px] border border-[var(--line)] bg-[var(--card)] px-6 py-12 sm:px-10 md:px-[56px] md:py-[78px]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            {/* Soft radial accent glow in top-right corner, behind content */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 z-0 h-[420px] w-[420px] rounded-full blur-[26px]"
              style={{
                background:
                  "radial-gradient(circle, var(--halo) 0%, transparent 70%)",
              }}
            />

            <div className="relative z-10">
              <h2
                id="contact-heading"
                className="font-heading text-[clamp(40px,4.6vw,66px)] font-semibold leading-[1] tracking-[-0.04em] text-[var(--ink)]"
              >
                <span className="block">Let&apos;s build</span>
                <span className="block">
                  something<span className="text-[var(--accent)]">.</span>
                </span>
              </h2>

              <div className="mt-7">
                <a
                  href={LINKS.mailto}
                  className="group inline-flex max-w-full items-center gap-3"
                >
                  <span className="truncate border-b border-[var(--line-strong)] pb-1.5 font-heading text-[clamp(22px,3.2vw,30px)] font-medium tracking-[-0.02em] text-[var(--ink)] transition-colors duration-150 group-hover:border-[var(--accent)]">
                    {LINKS.email}
                  </span>
                  <ArrowUpRightIcon className="h-[18px] w-[18px] shrink-0 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>

              <div className="mt-14 mb-8 h-px w-full bg-[var(--line)]" />

              {/* Five labelled facts in one row, wrapping below 1100px */}
              <dl className="flex flex-wrap items-start justify-between gap-x-[26px] gap-y-5 min-[1100px]:flex-nowrap">
                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    LOCATION
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-[var(--ink-2)] whitespace-nowrap">
                    Alexandria, Egypt
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    TIMEZONE
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-[var(--ink-2)] whitespace-nowrap">
                    UTC+2 · Cairo
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    GITHUB
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                    <a
                      href={LINKS.github}
                      target="_blank"
                      rel="noopener"
                      className="transition-colors duration-150 hover:text-[var(--ink)] break-all sm:break-normal"
                    >
                      github.com/ansalking150
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    LINKEDIN
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-[var(--ink-2)]">
                    <a
                      href={LINKS.linkedin}
                      target="_blank"
                      rel="noopener"
                      className="transition-colors duration-150 hover:text-[var(--ink)] break-all sm:break-normal"
                    >
                      linkedin.com/in/anas-ahmed-106a33362
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    AVAILABILITY
                  </dt>
                  <dd className="mt-1.5 text-[13px] text-[var(--ink-2)] whitespace-nowrap">
                    Freelance &amp; part-time, remote
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="relative z-10 mx-auto w-full max-w-[1240px] px-5 sm:px-[40px] pt-12 pb-12">
        <div className="grid grid-cols-1 items-center gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] sm:grid-cols-[1fr_auto_1fr]">
          <p>Anas Ahmed, 2026</p>

          <div className="flex items-center gap-6">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-[var(--ink)]"
            >
              <span>GitHub</span>
              <ArrowUpRightIcon className="h-[10px] w-[10px]" />
            </a>
            <a
              href={LINKS.linkedin}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-[var(--ink)]"
            >
              <span>LinkedIn</span>
              <ArrowUpRightIcon className="h-[10px] w-[10px]" />
            </a>
          </div>

          <p className="sm:text-right">Designed &amp; built by me</p>
        </div>
      </footer>
    </>
  );
}
