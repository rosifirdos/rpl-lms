/**
 * features/landing/components/LandingNavbar.tsx
 *
 * Navbar sticky landing page (design-landing-page-baru.md §5.1):
 * - Kiri: logo mark geometrik lime + wordmark "E-Learning Kampus".
 * - Tengah (desktop ≥ 768px): tautan anchor section.
 * - Kanan: pengalih tema + CTA pill "Masuk" → /login.
 *
 * Navbar melekat di atas viewport (sticky top-0). Di puncak halaman ia
 * menyatu dengan kanvas; setelah digulir, latar solid + garis bawah tipis
 * dipasang agar tetap terbaca.
 *
 * Mobile (< 768px): navigasi diringkas menjadi drawer — dibuka tombol
 * hamburger 44×44px, ditutup via Escape, klik backdrop, atau setelah
 * memilih tautan. Scroll body dikunci selama drawer terbuka.
 *
 * Seluruh CTA statis menuju /login karena landing hanya dilihat pengguna
 * anonim (sesi aktif dialihkan PublicRootRoute ke /dashboard).
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '../../../stores/themeStore';
import { LANDING_NAV_LINKS } from '../landingContent';
import { LandingLinkButton } from './LandingLinkButton';

/** Ambang scroll (px) sebelum navbar memasang latar solid. */
const SCROLL_THRESHOLD_PX = 8;

/** Logo mark geometrik (lime + hijau hutan) — dekoratif. */
export function BrandMark() {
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

/** Tombol pengalih tema bergaya kanvas landing. */
export function LandingThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';
  const label = isDark ? 'Aktifkan mode cerah' : 'Aktifkan mode gelap';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-landing-hairline text-landing-text transition-colors hover:bg-landing-text/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
    >
      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </button>
  );
}

/** Kelas bersama tautan navbar desktop & drawer mobile. */
const NAV_LINK_CLASSES =
  'inline-flex min-h-[44px] items-center rounded-full px-3 text-[13px] font-medium text-landing-text-muted transition-colors hover:bg-landing-text/5 hover:text-landing-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest';

export function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);
  const everOpenedRef = useRef(false);

  // Deteksi scroll: navbar melayang memasang latar solid + garis bawah.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Escape menutup drawer mobile (navigasi keyboard).
  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  // Fokus pindah ke tautan pertama drawer saat terbuka dan dikembalikan ke
  // tombol hamburger saat ditutup — hanya setelah drawer pernah dibuka.
  useEffect(() => {
    if (menuOpen) {
      everOpenedRef.current = true;
      firstDrawerLinkRef.current?.focus();
      return;
    }
    if (everOpenedRef.current) {
      document.getElementById('landing-menu-toggle')?.focus();
    }
  }, [menuOpen]);

  // Kunci scroll body selama drawer terbuka agar latar tidak ikut menggulir.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? 'border-b border-landing-hairline bg-landing-canvas/90 shadow-sm backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-space-sm px-4 py-4 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
        >
          <BrandMark />
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold tracking-tight text-landing-text">
              E-Learning Kampus
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-landing-forest-soft">
              RPL 2026
            </span>
          </span>
        </Link>

        {/* Tautan anchor — tampil mulai breakpoint md (768px). */}
        <ul className="hidden items-center gap-1 md:flex">
          {LANDING_NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={NAV_LINK_CLASSES}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-space-sm">
          <LandingThemeToggle />
          <LandingLinkButton
            to="/login"
            icon={
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            }
            className="px-5"
          >
            Masuk
          </LandingLinkButton>

          {/* Hamburger drawer — hanya di bawah md (375px). */}
          <button
            type="button"
            id="landing-menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-landing-text transition-colors hover:bg-landing-text/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest md:hidden"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              {menuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {/* Drawer mobile: backdrop + panel di bawah navbar. */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={closeMenu}
            className="fixed inset-0 z-30 animate-landing-fade-in bg-overlay backdrop-blur-sm md:hidden"
          />
          <div
            id="landing-mobile-menu"
            className="absolute inset-x-0 top-full z-40 animate-landing-fade-in border-t border-landing-hairline bg-landing-canvas/95 px-4 pb-4 pt-2 backdrop-blur-md md:hidden"
          >
            <ul className="flex flex-col">
              {LANDING_NAV_LINKS.map((link, index) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={closeMenu}
                    ref={index === 0 ? firstDrawerLinkRef : undefined}
                    className={NAV_LINK_CLASSES}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <LandingLinkButton
              to="/login"
              onClick={closeMenu}
              icon={
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              }
              className="mt-3 w-full"
            >
              Masuk
            </LandingLinkButton>
          </div>
        </>
      )}
    </header>
  );
}
