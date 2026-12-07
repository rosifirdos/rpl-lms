/**
 * features/landing/components/StepsSection.tsx
 *
 * "Start Managing Your Money in 3 Easy Steps" versi LMS
 * (design-landing-page-baru.md §5.5, id="alur-16-pertemuan"):
 * - Banner penuh berwarna lime dengan watermark raksasa "E-LEARNING".
 * - Grid 2 kolom: kiri mockup kartu gelap (progres kelas), kanan daftar
 *   3 langkah dengan ikon lingkaran hijau hutan.
 *
 * Responsif: 1 kolom di bawah lg (mockup di atas, langkah di bawah).
 */

import { CLASS_MOCKUP, STEP_ITEMS } from '../landingContent';
import { Reveal } from './Reveal';

export function StepsSection() {
  return (
    <section
      id="alur-16-pertemuan"
      aria-label="Alur belajar 16 pertemuan"
      className="relative w-full overflow-hidden bg-landing-lime"
    >
      {/* Watermark raksasa di latar. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[22vw] font-extrabold leading-none tracking-tight text-landing-ink/5"
      >
        E-LEARNING
      </span>

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-24">
        {/* Kolom kiri — mockup kartu gelap */}
        <Reveal direction="left" className="mx-auto w-full max-w-md">
          <div className="rounded-3xl bg-landing-obsidian p-7 text-white shadow-2xl shadow-landing-ink/30 transition-transform duration-500 motion-safe:hover:-translate-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {CLASS_MOCKUP.selectorIcon}
                </span>
                {CLASS_MOCKUP.selectorLabel}
              </span>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
              >
                <span className="material-symbols-outlined text-[20px]">visibility_off</span>
              </span>
            </div>

            <div className="mt-12">
              <p className="text-sm text-white/70">{CLASS_MOCKUP.balanceLabel}</p>
              <p className="mt-2 font-landing-mono text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {CLASS_MOCKUP.balanceValue}
              </p>
              <p className="mt-1 text-xs text-white/60">{CLASS_MOCKUP.balanceHint}</p>
            </div>

            <div className="mt-10 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10" aria-hidden="true">
                <span className="material-symbols-outlined text-[22px]">grid_view</span>
              </span>
              {CLASS_MOCKUP.actions.map((action) => (
                <span
                  key={action}
                  className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium"
                >
                  {action}
                </span>
              ))}
              <span
                aria-hidden="true"
                className="ml-auto flex h-11 w-11 items-center justify-center rounded-full bg-landing-lime text-landing-ink"
              >
                <span className="material-symbols-outlined text-[24px]">add</span>
              </span>
            </div>
          </div>
        </Reveal>

        {/* Kolom kanan — judul & 3 langkah */}
        <Reveal direction="right" delay={120}>
          <h2 className="text-display-section text-landing-ink">
            Mulai Kelola Perkuliahan Anda dalam 3 Langkah Mudah
          </h2>

          <ol className="mt-8 flex flex-col gap-6">
            {STEP_ITEMS.map((step, index) => (
              <li key={step.title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-landing-forest text-landing-lime"
                >
                  <span className="material-symbols-outlined text-[24px]">{step.icon}</span>
                </span>
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-landing-forest-soft">
                    Langkah {index + 1}
                  </span>
                  <h3 className="mt-0.5 text-lg font-semibold tracking-tight text-landing-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-landing-ink/80">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}