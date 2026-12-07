/**
 * features/landing/components/HeroSection.tsx
 *
 * Hero landing page (design-landing-page-baru.md §5.2):
 * - Kolom kiri: headline 3 baris dengan sorotan hijau,
 *   sub-headline, grup CTA (pill lime + tombol "Pelajari Fitur" bergaya
 *   "Watch Video"), divider tipis, dan dua baris pill tag kategori.
 * - Kolom kanan: HeroVisual (kartu mahasiswa/dosen + widget mengambang).
 *
 * Responsif: 2 kolom desktop → 1 kolom di bawah lg (teks di atas, visual
 * di bawah) sesuai design §6.
 */

import { HERO_TAG_ROWS } from '../landingContent';
import { LandingLinkButton } from './LandingLinkButton';
import { HeroVisual } from './HeroVisual';

export function HeroSection() {
  return (
    <section
      aria-labelledby="landing-hero-title"
      className="relative mx-auto w-full max-w-[1200px] px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14"
    >
      {/* Gumpalan gradasi latar yang bergerak pelan — dekoratif. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <span className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-landing-lime/20 blur-3xl motion-safe:animate-landing-blob" />
        <span className="absolute right-0 top-24 h-80 w-80 rounded-full bg-landing-teal/10 blur-3xl motion-safe:animate-landing-blob [animation-delay:4s]" />
      </div>

      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-10">
        {/* Kolom kiri — teks & CTA (muncul bertahap). */}
        <div className="flex flex-col items-start">
          <h1
            id="landing-hero-title"
            className="animate-landing-fade-up text-display-landing text-landing-text"
          >
            Pembelajaran Kampus Terstruktur,{' '}
            <span className="text-landing-forest-soft">Lebih Cerdas</span>
          </h1>

          <p className="mt-5 max-w-xl animate-landing-fade-up text-base leading-relaxed text-landing-text-muted [animation-delay:100ms] sm:text-lg">
            Platform e-learning terpadu untuk materi terproteksi, presensi digital,
            tugas, kuis ber-timer server, serta gatekeeping UTS/UAS berbasis
            kehadiran.
          </p>

          {/* Grup CTA */}
          <div className="mt-8 flex w-full animate-landing-fade-up flex-col items-stretch gap-4 [animation-delay:200ms] sm:w-auto sm:flex-row sm:items-center">
            <LandingLinkButton
              to="/login"
              variant="primary"
              icon={
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              }
            >
              Mulai Belajar
            </LandingLinkButton>

            <a
              href="#fitur"
              className="group inline-flex min-h-[44px] items-center gap-3 rounded-full px-1 text-sm font-semibold text-landing-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-landing-forest/20 bg-landing-forest text-white transition-transform group-hover:scale-105">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  play_arrow
                </span>
              </span>
              Pelajari Fitur
            </a>
          </div>

          {/* Divider tipis */}
          <hr className="mt-8 w-full max-w-xl animate-landing-fade-up border-landing-hairline [animation-delay:300ms]" />

          {/* Dua baris pill tag kategori */}
          <div className="mt-5 flex animate-landing-fade-up flex-col gap-2.5 [animation-delay:360ms]">
            {HERO_TAG_ROWS.map((row, rowIndex) => (
              <ul key={rowIndex} className="flex flex-wrap gap-2.5">
                {row.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center rounded-full border border-landing-muted/40 px-3.5 py-1 text-[12px] font-medium text-landing-text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Kolom kanan — visual kartu */}
        <HeroVisual />
      </div>
    </section>
  );
}
