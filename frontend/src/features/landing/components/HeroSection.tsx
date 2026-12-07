/**
 * features/landing/components/HeroSection.tsx
 *
 * Hero landing page (design-landing-page-baru.md §5.2):
 * - Kolom kiri: badge kecil, headline 3 baris dengan sorotan hijau,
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
      className="mx-auto w-full max-w-[1200px] px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-10">
        {/* Kolom kiri — teks & CTA */}
        <div className="animate-landing-fade-up flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-landing-hairline bg-landing-surface px-3.5 py-1.5 text-[12px] font-medium text-landing-text-muted">
            <span className="h-2 w-2 rounded-full bg-landing-lime" aria-hidden="true" />
            Sistem Pembelajaran Daring • RPL 2026
          </span>

          <h1
            id="landing-hero-title"
            className="mt-5 text-display-landing text-landing-text"
          >
            Pembelajaran Kampus Terstruktur,{' '}
            <span className="text-landing-forest-soft">Lebih Cerdas</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-landing-text-muted sm:text-lg">
            Platform e-learning terpadu untuk materi terproteksi, presensi digital,
            tugas, kuis ber-timer server, serta gatekeeping UTS/UAS berbasis
            kehadiran.
          </p>

          {/* Grup CTA */}
          <div className="mt-8 flex w-full flex-col items-stretch gap-4 sm:w-auto sm:flex-row sm:items-center">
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
          <hr className="mt-8 w-full max-w-xl border-landing-hairline" />

          {/* Dua baris pill tag kategori */}
          <div className="mt-5 flex flex-col gap-2.5">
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
