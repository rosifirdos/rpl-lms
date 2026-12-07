/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Semua warna mengacu ke CSS custom property di src/index.css yang
      // menyimpan triplet channel (mis. `15 23 42`) untuk mode cerah & gelap.
      // `<alpha-value>` menjaga modifier opasitas (`/20`, `/30`, `/80`) tetap
      // berfungsi. JANGAN mengembalikan hex literal di sini.
      colors: {
        // --- Surface ---
        'surface': 'rgb(var(--surface) / <alpha-value>)',
        'surface-bright': 'rgb(var(--surface-bright) / <alpha-value>)',
        'surface-dim': 'rgb(var(--surface-dim) / <alpha-value>)',
        'surface-container-lowest': 'rgb(var(--surface-container-lowest) / <alpha-value>)',
        'surface-container-low': 'rgb(var(--surface-container-low) / <alpha-value>)',
        'surface-container': 'rgb(var(--surface-container) / <alpha-value>)',
        'surface-container-high': 'rgb(var(--surface-container-high) / <alpha-value>)',
        'surface-container-highest': 'rgb(var(--surface-container-highest) / <alpha-value>)',
        'surface-variant': 'rgb(var(--surface-variant) / <alpha-value>)',
        'background': 'rgb(var(--background) / <alpha-value>)',
        'scrim': 'rgb(var(--scrim) / <alpha-value>)',
        // `bg-overlay` didefinisikan manual di index.css (@layer utilities),
        // bukan lewat colors, karena opasitasnya mengikuti mode.

        // --- Text / outline ---
        'on-surface': 'rgb(var(--on-surface) / <alpha-value>)',
        'on-surface-variant': 'rgb(var(--on-surface-variant) / <alpha-value>)',
        'on-background': 'rgb(var(--on-background) / <alpha-value>)',
        'outline': 'rgb(var(--outline) / <alpha-value>)',
        'outline-variant': 'rgb(var(--outline-variant) / <alpha-value>)',

        // --- Primary ---
        'primary': 'rgb(var(--primary) / <alpha-value>)',
        'primary-hover': 'rgb(var(--primary-hover) / <alpha-value>)',
        'primary-active': 'rgb(var(--primary-active) / <alpha-value>)',
        'on-primary': 'rgb(var(--on-primary) / <alpha-value>)',
        'primary-container': 'rgb(var(--primary-container) / <alpha-value>)',
        'on-primary-container': 'rgb(var(--on-primary-container) / <alpha-value>)',
        'primary-fixed': 'rgb(var(--primary-fixed) / <alpha-value>)',
        'primary-fixed-dim': 'rgb(var(--primary-fixed-dim) / <alpha-value>)',
        'on-primary-fixed': 'rgb(var(--on-primary-fixed) / <alpha-value>)',
        'on-primary-fixed-variant': 'rgb(var(--on-primary-fixed-variant) / <alpha-value>)',
        'surface-tint': 'rgb(var(--surface-tint) / <alpha-value>)',
        'inverse-primary': 'rgb(var(--inverse-primary) / <alpha-value>)',

        // --- Secondary ---
        'secondary': 'rgb(var(--secondary) / <alpha-value>)',
        'on-secondary': 'rgb(var(--on-secondary) / <alpha-value>)',
        'secondary-container': 'rgb(var(--secondary-container) / <alpha-value>)',
        'on-secondary-container': 'rgb(var(--on-secondary-container) / <alpha-value>)',
        'secondary-fixed': 'rgb(var(--secondary-fixed) / <alpha-value>)',
        'secondary-fixed-dim': 'rgb(var(--secondary-fixed-dim) / <alpha-value>)',
        'on-secondary-fixed': 'rgb(var(--on-secondary-fixed) / <alpha-value>)',
        'on-secondary-fixed-variant': 'rgb(var(--on-secondary-fixed-variant) / <alpha-value>)',

        // --- Tertiary ---
        'tertiary': 'rgb(var(--tertiary) / <alpha-value>)',
        'tertiary-hover': 'rgb(var(--tertiary-hover) / <alpha-value>)',
        'on-tertiary': 'rgb(var(--on-tertiary) / <alpha-value>)',
        'tertiary-container': 'rgb(var(--tertiary-container) / <alpha-value>)',
        'on-tertiary-container': 'rgb(var(--on-tertiary-container) / <alpha-value>)',
        'tertiary-fixed': 'rgb(var(--tertiary-fixed) / <alpha-value>)',
        'tertiary-fixed-dim': 'rgb(var(--tertiary-fixed-dim) / <alpha-value>)',
        'on-tertiary-fixed': 'rgb(var(--on-tertiary-fixed) / <alpha-value>)',
        'on-tertiary-fixed-variant': 'rgb(var(--on-tertiary-fixed-variant) / <alpha-value>)',

        // --- Error ---
        'error': 'rgb(var(--error) / <alpha-value>)',
        'on-error': 'rgb(var(--on-error) / <alpha-value>)',
        'error-container': 'rgb(var(--error-container) / <alpha-value>)',
        'on-error-container': 'rgb(var(--on-error-container) / <alpha-value>)',

        // --- Inverse ---
        'inverse-surface': 'rgb(var(--inverse-surface) / <alpha-value>)',
        'inverse-on-surface': 'rgb(var(--inverse-on-surface) / <alpha-value>)',

        // === MVP2 Semantic Tokens ===
        // Dipakai halaman kelas, materi, presensi, dan rekap. Nilainya kini
        // bertema (lihat index.css) sehingga ikut berubah di mode gelap.
        'mvp-page': 'rgb(var(--mvp-page) / <alpha-value>)',
        'mvp-card': 'rgb(var(--mvp-card) / <alpha-value>)',
        'mvp-subtle': 'rgb(var(--mvp-subtle) / <alpha-value>)',
        'mvp-line': 'rgb(var(--mvp-line) / <alpha-value>)',
        'mvp-ink': 'rgb(var(--mvp-ink) / <alpha-value>)',
        'mvp-body': 'rgb(var(--mvp-body) / <alpha-value>)',
        'mvp-muted': 'rgb(var(--mvp-muted) / <alpha-value>)',
        'mvp-primary': 'rgb(var(--mvp-primary) / <alpha-value>)',
        'mvp-primary-hover': 'rgb(var(--mvp-primary-hover) / <alpha-value>)',
        'mvp-primary-strong': 'rgb(var(--mvp-primary-strong) / <alpha-value>)',
        'mvp-primary-soft': 'rgb(var(--mvp-primary-soft) / <alpha-value>)',
        'mvp-primary-tint': 'rgb(var(--mvp-primary-tint) / <alpha-value>)',
        'mvp-success': 'rgb(var(--mvp-success) / <alpha-value>)',
        'mvp-success-ink': 'rgb(var(--mvp-success-ink) / <alpha-value>)',
        'mvp-success-strong': 'rgb(var(--mvp-success-strong) / <alpha-value>)',
        'mvp-success-soft': 'rgb(var(--mvp-success-soft) / <alpha-value>)',
        'mvp-success-tint': 'rgb(var(--mvp-success-tint) / <alpha-value>)',
        'mvp-warning': 'rgb(var(--mvp-warning) / <alpha-value>)',
        'mvp-warning-ink': 'rgb(var(--mvp-warning-ink) / <alpha-value>)',
        'mvp-warning-base': 'rgb(var(--mvp-warning-base) / <alpha-value>)',
        'mvp-warning-soft': 'rgb(var(--mvp-warning-soft) / <alpha-value>)',
        'mvp-warning-tint': 'rgb(var(--mvp-warning-tint) / <alpha-value>)',
        'mvp-danger': 'rgb(var(--mvp-danger) / <alpha-value>)',
        'mvp-danger-ink': 'rgb(var(--mvp-danger-ink) / <alpha-value>)',
        'mvp-danger-strong': 'rgb(var(--mvp-danger-strong) / <alpha-value>)',
        'mvp-danger-soft': 'rgb(var(--mvp-danger-soft) / <alpha-value>)',
        'mvp-danger-tint': 'rgb(var(--mvp-danger-tint) / <alpha-value>)',

        // === Status semantik ===
        // Menggantikan palet mentah (emerald/amber/sky/rose/blue). `-ink` untuk
        // teks & ikon, `-solid` untuk latar tombol penuh bersama `text-white`.
        'success-ink': 'rgb(var(--success-ink) / <alpha-value>)',
        'success-soft': 'rgb(var(--success-soft) / <alpha-value>)',
        'success-border': 'rgb(var(--success-border) / <alpha-value>)',
        'success-solid': 'rgb(var(--success-solid) / <alpha-value>)',
        'warning-ink': 'rgb(var(--warning-ink) / <alpha-value>)',
        'warning-soft': 'rgb(var(--warning-soft) / <alpha-value>)',
        'warning-border': 'rgb(var(--warning-border) / <alpha-value>)',
        'warning-solid': 'rgb(var(--warning-solid) / <alpha-value>)',
        'info-ink': 'rgb(var(--info-ink) / <alpha-value>)',
        'info-soft': 'rgb(var(--info-soft) / <alpha-value>)',
        'info-border': 'rgb(var(--info-border) / <alpha-value>)',
        'info-solid': 'rgb(var(--info-solid) / <alpha-value>)',
        'danger-ink': 'rgb(var(--danger-ink) / <alpha-value>)',
        'danger-soft': 'rgb(var(--danger-soft) / <alpha-value>)',
        'danger-border': 'rgb(var(--danger-border) / <alpha-value>)',
        'danger-solid': 'rgb(var(--danger-solid) / <alpha-value>)',

        // === Landing Page — tema "ADINSY" (warm lime fintech) ===
        // Palet khusus halaman publik `/` (features/landing/). Light mode:
        // kanvas off-white hangat; dark mode: kanvas hijau malam (index.css).
        // `landing-ink` dipakai sebagai teks gelap konstan di atas kartu
        // terang (lime/putih) pada kedua mode.
        'landing-canvas': 'rgb(var(--landing-canvas) / <alpha-value>)',
        'landing-surface': 'rgb(var(--landing-surface) / <alpha-value>)',
        'landing-text': 'rgb(var(--landing-text) / <alpha-value>)',
        'landing-text-muted': 'rgb(var(--landing-text-muted) / <alpha-value>)',
        'landing-hairline': 'rgb(var(--landing-hairline) / <alpha-value>)',
        'landing-lime': 'rgb(var(--landing-lime) / <alpha-value>)',
        'landing-lime-bright': 'rgb(var(--landing-lime-bright) / <alpha-value>)',
        'landing-lime-mid': 'rgb(var(--landing-lime-mid) / <alpha-value>)',
        'landing-lime-deep': 'rgb(var(--landing-lime-deep) / <alpha-value>)',
        'landing-forest': 'rgb(var(--landing-forest) / <alpha-value>)',
        'landing-forest-soft': 'rgb(var(--landing-forest-soft) / <alpha-value>)',
        'landing-teal': 'rgb(var(--landing-teal) / <alpha-value>)',
        'landing-teal-deep': 'rgb(var(--landing-teal-deep) / <alpha-value>)',
        'landing-ink': 'rgb(var(--landing-ink) / <alpha-value>)',
        'landing-obsidian': 'rgb(var(--landing-obsidian) / <alpha-value>)',
        'landing-muted': 'rgb(var(--landing-muted) / <alpha-value>)',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
      spacing: {
        gutter: '1.5rem',
        margin: '2rem',
        'margin-mobile': '1rem',
        'space-md': '1rem',
        'space-xl': '2rem',
        'gutter-mobile': '1rem',
        'space-sm': '0.5rem',
        'space-xs': '0.25rem',
        'space-lg': '1.5rem',
      },
      // Semua token font memakai keluarga sans-serif generik (font sistem),
      // KECUALI `landing`: halaman publik memakai Plus Jakarta Sans sesuai
      // landing_page_design.md (dimuat via Google Fonts di index.html).
      fontFamily: {
        'headline-md': ['sans-serif'],
        'headline-lg': ['sans-serif'],
        'body-md': ['sans-serif'],
        'display-hero': ['sans-serif'],
        'label-sm': ['sans-serif'],
        'display-hero-mobile': ['sans-serif'],
        'body-lg': ['sans-serif'],
        'body-sm': ['sans-serif'],
        'title-md': ['sans-serif'],
        'label-md': ['sans-serif'],
        caption: ['sans-serif'],
        'title-lg': ['sans-serif'],
        landing: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        // Font display untuk nomor kartu & saldo (font presisi monospace).
        'landing-mono': ['"JetBrains Mono"', '"Space Grotesk"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.01em', fontWeight: '600' }],
        'headline-lg': ['30px', { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'body-md': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'display-hero': ['40px', { lineHeight: '48px', letterSpacing: '-0.02em', fontWeight: '800' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.02em', fontWeight: '600' }],
        'display-hero-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'body-lg': ['16px', { lineHeight: '26px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '18px', fontWeight: '400' }],
        'title-md': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'label-md': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        caption: ['11px', { lineHeight: '14px', fontWeight: '500' }],
        'title-lg': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        // Ukuran display landing (landing_page_design.md §4): memakai clamp()
        // agar skala mulus 375px → 1440px tanpa breakpoint tambahan. Minimum
        // 1.875rem (30px) mengikuti ketentuan mobile §6 (setara text-3xl).
        'display-landing': [
          'clamp(2rem, 4vw, 3.5rem)',
          { lineHeight: '1.12', letterSpacing: '-0.025em', fontWeight: '700' },
        ],
        'display-section': [
          'clamp(1.75rem, 3.2vw, 2.75rem)',
          { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '600' },
        ],
        // Angka metrik besar kartu bento (landing_page_design.md §4).
        'stat-landing': [
          'clamp(2.25rem, 4vw, 3.25rem)',
          { lineHeight: '1', fontWeight: '600' },
        ],
      },
      keyframes: {
        // Animasi halus landing page. Dimatikan otomatis bagi pengguna dengan
        // prefers-reduced-motion (lihat index.css).
        'landing-fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'landing-fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        // Slide masuk dari samping (untuk hero/kolom kiri-kanan).
        'landing-fade-left': {
          '0%': { opacity: '0', transform: 'translateX(-28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'landing-fade-right': {
          '0%': { opacity: '0', transform: 'translateX(28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'landing-scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'landing-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        // Denyut lembut lingkaran orbital hero.
        'landing-orbital': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.55' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
        // Gumpalan gradasi latar yang bergerak sangat pelan.
        'landing-blob': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(2%, -3%, 0) scale(1.06)' },
          '66%': { transform: 'translate3d(-2%, 2%, 0) scale(0.97)' },
        },
      },
      animation: {
        'landing-fade-up': 'landing-fade-up 0.6s ease-out both',
        'landing-fade-in': 'landing-fade-in 0.7s ease-out both',
        'landing-fade-left': 'landing-fade-left 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'landing-fade-right': 'landing-fade-right 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'landing-scale-in': 'landing-scale-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'landing-float': 'landing-float 6s ease-in-out infinite',
        'landing-orbital': 'landing-orbital 8s ease-in-out infinite',
        'landing-blob': 'landing-blob 18s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
