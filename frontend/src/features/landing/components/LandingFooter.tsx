/**
 * features/landing/components/LandingFooter.tsx
 *
 * Footer landing page (design-landing-page-baru.md §5.6):
 * - Kolom brand + tagline (logo mark geometrik).
 * - Navigasi footer: Masuk (/login) + anchor section.
 * - Informasi tim.
 * - Baris hak cipta.
 *
 * Tidak menautkan /dashboard karena footer hanya dilihat pengguna anonim.
 */

import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';

const FOOTER_LINK_CLASSES =
  'inline-flex min-h-[44px] items-center gap-1.5 text-sm text-landing-text-muted transition-colors hover:text-landing-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest sm:min-h-0';

function FooterBrandMark() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-landing-forest"
    >
      <span className="absolute h-5 w-5 rotate-45 rounded-[4px] bg-landing-lime" />
      <span className="absolute h-2 w-2 rounded-full bg-landing-ink" />
    </span>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-landing-hairline bg-landing-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8">
        <Reveal className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand + tagline */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <FooterBrandMark />
              <span className="flex flex-col leading-tight">
                <span className="text-[15px] font-bold tracking-tight text-landing-text">
                  E-Learning Kampus
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-landing-forest-soft">
                  RPL 2026
                </span>
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-landing-text-muted">
              Sistem pembelajaran daring untuk perkuliahan dan blended learning
              dengan 16 pertemuan terstruktur, presensi digital, dan
              gatekeeping UTS/UAS.
            </p>
          </div>

          {/* Navigasi footer */}
          <nav aria-label="Tautan footer">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-landing-text-muted">
              Navigasi
            </h2>
            <ul className="mt-2 flex flex-col">
              <li>
                <Link to="/login" className={FOOTER_LINK_CLASSES}>
                  Masuk ke LMS
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </li>
              <li>
                <a href="#fitur" className={FOOTER_LINK_CLASSES}>
                  Fitur Utama
                </a>
              </li>
              <li>
                <a href="#alur-16-pertemuan" className={FOOTER_LINK_CLASSES}>
                  Alur Belajar
                </a>
              </li>
              <li>
                <a href="#faq" className={FOOTER_LINK_CLASSES}>
                  FAQ
                </a>
              </li>
            </ul>
          </nav>

          {/* Informasi tim */}
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-landing-text-muted">
              Informasi
            </h2>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-landing-text-muted">
              <li>Team Membangun Negeri — RPL 2026</li>
              <li>Sistem Pembelajaran Daring (LMS) Kampus</li>
              <li>3 peran: Admin, Dosen, Mahasiswa</li>
            </ul>
          </div>
        </Reveal>

        <div className="mt-8 border-t border-landing-hairline pt-4">
          <p className="text-center text-xs text-landing-text-muted sm:text-left">
            © 2026 Team Membangun Negeri — RPL 2026. Seluruh hak cipta.
          </p>
        </div>
      </div>
    </footer>
  );
}