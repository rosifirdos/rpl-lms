/**
 * features/landing/components/PricingSection.tsx
 *
 * Pricing preview (design-landing-page-baru.md §5.6, id="harga"):
 * - Header bar: badge hijau hutan "Harga" + teks kecil di kanan.
 * - Subtext paragraf singkat.
 * - Dua kartu paket (Mahasiswa / Institusi) — versi LMS tanpa biaya
 *   tersembunyi.
 */

import { PRICING_PLANS } from '../landingContent';
import { LandingLinkButton } from './LandingLinkButton';
import { Reveal } from './Reveal';

export function PricingSection() {
  return (
    <section
      id="harga"
      aria-label="Biaya"
      className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Header bar */}
      <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex w-fit items-center rounded-full bg-landing-forest px-4 py-1.5 text-[12px] font-medium text-white">
          Harga
        </span>
        <p className="text-sm text-landing-text-muted">
          Coba gratis. Akses penuh tanpa biaya tersembunyi.
        </p>
      </Reveal>

      <Reveal delay={80}>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-landing-text-muted">
          Mahasiswa aktif mendapat akses penuh ke kelas yang di-enroll oleh Admin.
          Untuk program studi dengan banyak kelas &amp; dosen, tersedia paket
          institusi yang menyesuaikan kebutuhan.
        </p>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        {PRICING_PLANS.map((plan, index) => (
          <Reveal key={plan.name} delay={index * 120} className="h-full">
            <article
              className={`flex h-full flex-col rounded-3xl border p-6 transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-xl ${
                plan.highlight
                  ? 'border-landing-lime-mid bg-landing-surface shadow-lg shadow-landing-lime/10'
                  : 'border-landing-hairline bg-landing-surface'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-landing-text">
                  {plan.name}
                </h3>
                {plan.highlight && (
                  <span className="rounded-full bg-landing-lime px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-landing-ink">
                    Populer
                  </span>
                )}
              </div>

              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-landing-text">
                  {plan.price}
                </span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-landing-text-muted">
                {plan.description}
              </p>

              <ul className="mt-5 flex flex-col gap-2">
                {plan.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-sm text-landing-text-muted"
                  >
                    <span
                      className="material-symbols-outlined mt-0.5 text-[16px] text-landing-forest-soft"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex pt-2">
                {plan.highlight ? (
                  <LandingLinkButton to="/login" variant="primary" className="w-full">
                    Masuk
                  </LandingLinkButton>
                ) : (
                  <LandingLinkButton href="#faq" variant="ghost" className="w-full">
                    Pelajari Lebih Lanjut
                  </LandingLinkButton>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
