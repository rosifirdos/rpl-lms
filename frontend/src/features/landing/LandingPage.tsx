/**
 * features/landing/LandingPage.tsx
 *
 * Landing page publik E-Learning Kampus — pintu masuk sebelum form login.
 *
 * Tampilan mengikuti design-landing-page-baru.md (tema "ADINSY" — warm lime
 * fintech), sementara konten tetap menggunakan identitas & fakta produk LMS:
 * - Navbar sticky dengan tautan anchor + CTA "Masuk".
 * - Hero 2 kolom: headline dengan sorotan hijau, grup CTA, pill tag kategori,
 *   dan visual kartu mahasiswa/dosen dengan widget mengambang.
 * - Social proof program studi & ekosistem.
 * - Features 4 kolom + section peran (Admin/Dosen/Mahasiswa).
 * - Alur "3 langkah mudah" di atas banner lime.
 * - Pricing preview, FAQ native <details>, dan footer.
 *
 * Rute `/` dibungkus `PublicRootRoute` (routes/index.tsx): halaman ini hanya
 * pernah dilihat pengguna anonim — sesi `authenticated` dialihkan langsung ke
 * /dashboard, sehingga seluruh CTA di sini statis menuju /login.
 *
 * Gaya mengikuti token landing (`--landing-*` di index.css) dengan dukungan
 * mode gelap, target sentuh 44px, dan WCAG 2.1 AA.
 */

import { LandingNavbar } from './components/LandingNavbar';
import { HeroSection } from './components/HeroSection';
import { LogoStrip } from './components/LogoStrip';
import { FeaturesSection } from './components/FeaturesSection';
import { RolesSection } from './components/RolesSection';
import { StepsSection } from './components/StepsSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { LandingFooter } from './components/LandingFooter';
import { HelpFab } from './components/HelpFab';

export default function LandingPage() {
  return (
    // overflow-x-clip: menjaga kartu hero yang dimiringkan & lingkaran orbital
    // tidak memicu scroll horizontal pada body.
    <div className="font-landing flex min-h-screen flex-col overflow-x-clip bg-landing-canvas text-landing-text">
      {/* Skip link: lompat langsung ke konten utama via keyboard. */}
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-landing-forest focus:px-4 focus:py-3 focus:font-label-md focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <LandingNavbar />

      <main id="konten-utama" tabIndex={-1} className="focus:outline-none">
        <HeroSection />
        <LogoStrip />
        <FeaturesSection />
        <RolesSection />
        <StepsSection />
        <PricingSection />
        <FaqSection />
      </main>

      <LandingFooter />

      {/* FAB bantuan — mengarah ke section FAQ. */}
      <HelpFab />
    </div>
  );
}
