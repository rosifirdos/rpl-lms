/**
 * features/landing/components/LogoStrip.tsx
 *
 * Social proof di bawah hero (design-landing-page-baru.md §5.3): identitas
 * mata kuliah & ekosistem pembelajaran dalam gaya monokrom/netral di atas
 * kanvas hangat — selaras data seeder, bukan logo mitra eksternal.
 *
 * Mobile: item wrap rapi (tanpa overflow); desktop: satu baris terpusat.
 */

import { PARTNER_ITEMS } from '../landingContent';
import { Reveal } from './Reveal';

export function LogoStrip() {
  return (
    <section
      aria-label="Mata kuliah dan ekosistem pembelajaran"
      className="border-y border-landing-hairline bg-landing-canvas"
    >
      <Reveal className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-center text-[12px] font-semibold uppercase tracking-[0.14em] text-landing-text-muted">
          Program Studi &amp; Ekosistem Pembelajaran
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:gap-x-14">
          {PARTNER_ITEMS.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-2 text-landing-text-muted grayscale transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:text-landing-text hover:grayscale-0"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                {item.icon}
              </span>
              <span className="text-sm font-semibold tracking-tight">{item.label}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
