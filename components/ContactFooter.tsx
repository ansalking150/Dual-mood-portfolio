import { AmbientBackdrop } from "./AmbientBackdrop";
import { CairoTime } from "./CairoTime";
import { CopyEmailButton } from "./CopyEmailButton";
import { ArrowUpRightIcon } from "./Icons";
import { Reveal } from "./MotionPrimitives";
import { LINKS } from "./data";

export function ContactFooter() {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative z-10 scroll-mt-4 pt-[108px] md:pt-[132px]"
      >
        <div className="site-container relative">
          {/* Drifting blobs + dot grid behind Contact card */}
          <AmbientBackdrop placement="contact" />

          <Reveal className="relative z-10">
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

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href={LINKS.mailto}
                    data-cursor="magnetic"
                    className="group inline-flex max-w-full items-center gap-3 rounded-lg"
                  >
                    <span className="truncate border-b border-[var(--line-strong)] pb-1.5 font-heading text-[clamp(22px,3.2vw,30px)] font-medium tracking-[-0.02em] text-[var(--ink)] transition-colors duration-150 group-hover:border-[var(--accent)]">
                      {LINKS.email}
                    </span>
                    <ArrowUpRightIcon className="h-[18px] w-[18px] shrink-0 text-[var(--accent)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>

                  <CopyEmailButton />
                </div>

                <div className="mt-14 mb-8 h-px w-full bg-[var(--line)]" />

                {/* Five labelled facts in one row, wrapping below 1100px */}
                <dl className="flex flex-wrap items-start justify-between gap-x-[26px] gap-y-5 min-[1100px]:flex-nowrap">
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                      LOCATION
                    </dt>
                    <dd className="mt-1.5 whitespace-nowrap text-[13px] text-[var(--ink-2)]">
                      Alexandria, Egypt
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                      TIMEZONE
                    </dt>
                    <dd className="mt-1.5 whitespace-nowrap text-[13px] text-[var(--ink-2)]">
                      <CairoTime />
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
                        data-cursor="magnetic"
                        className="inline-block rounded-md break-all transition-colors duration-150 hover:text-[var(--ink)] sm:break-normal"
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
                        data-cursor="magnetic"
                        className="inline-block rounded-md break-all transition-colors duration-150 hover:text-[var(--ink)] sm:break-normal"
                      >
                        linkedin.com/in/anas-ahmed-106a33362
                      </a>
                    </dd>
                  </div>

                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--muted)]">
                      AVAILABILITY
                    </dt>
                    <dd className="mt-1.5 whitespace-nowrap text-[13px] text-[var(--ink-2)]">
                      Freelance &amp; part-time, remote
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="site-container relative z-10 pt-12 pb-12">
        <div className="grid grid-cols-1 items-center gap-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] sm:grid-cols-[1fr_auto_1fr]">
          <p>Anas Ahmed, 2026</p>

          <div className="flex items-center gap-6">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener"
              data-cursor="magnetic"
              className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 transition-colors duration-150 hover:text-[var(--ink)]"
            >
              <span>GitHub</span>
              <ArrowUpRightIcon className="h-[10px] w-[10px]" />
            </a>
            <a
              href={LINKS.linkedin}
              target="_blank"
              rel="noopener"
              data-cursor="magnetic"
              className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 transition-colors duration-150 hover:text-[var(--ink)]"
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
