/**
 * features/landing/landingContent.ts
 *
 * Konten statis landing page publik (tema "ADINSY" — warm lime fintech).
 * Tidak ada JSX dan tidak ada fetch — data murni agar mudah diuji dan aman
 * dirender publik.
 *
 * Konten tetap memakai identitas & fakta produk LMS (E-Learning Kampus):
 * 16 pertemuan, presensi digital, tugas/kuis ber-timer, gatekeeping UTS/UAS,
 * dan 3 peran. Tampilan visual mengikuti design-landing-page-baru.md.
 * Tidak ada metrik fiktif tanpa sumber data.
 */

export interface LandingNavLink {
  /** Label tampil di navbar (desktop) dan drawer (mobile). */
  label: string;
  /** Anchor section dalam halaman yang sama. */
  href: string;
}

/**
 * Tautan anchor navbar. Empat tautan pertama juga menjadi target uji e2e
 * (`tests/e2e/landing.spec.ts`): #fitur, #alur-16-pertemuan, #peran, #faq.
 */
export const LANDING_NAV_LINKS: LandingNavLink[] = [
  { label: 'Fitur Utama', href: '#fitur' },
  { label: 'Alur Belajar', href: '#alur-16-pertemuan' },
  { label: 'Peran', href: '#peran' },
  { label: 'Biaya', href: '#harga' },
  { label: 'FAQ', href: '#faq' },
];

// ---------------------------------------------------------------------------
// Hero — kolom kiri (teks) & kolom kanan (kartu + widget mengambang)
// ---------------------------------------------------------------------------

/** Dua baris pill tag kategori di bawah CTA hero (design §5.2). */
export const HERO_TAG_ROWS: string[][] = [
  ['Presensi Digital', 'Tugas', 'Kuis'],
  ['Materi Terproteksi', 'Nilai 0–100', 'UTS/UAS'],
];

/** Kartu utama hero — gradasi lime cerah (analog "kartu kredit" referensi). */
export const HERO_PRIMARY_CARD = {
  brand: 'Kartu Mahasiswa',
  number: '2211 0847 2026',
  holder: 'Rina Kartika',
  metaLabel: 'NIM',
  validLabel: 'Thru',
  validValue: '08/29',
} as const;

/** Kartu sekunder hero — gradasi hijau tua ke teal. */
export const HERO_SECONDARY_CARD = {
  brand: 'Kartu Dosen',
  network: 'KAMPUS',
  number: '1402 7719 2026',
  holder: 'Dr. Bagas Saputra',
  metaLabel: 'NIDN',
  validValue: '03/30',
} as const;

/** Widget statistik putih mengambang (bar chart mini). */
export const HERO_STAT_WIDGET = {
  title: 'Statistik Belajar',
  bars: [38, 62, 48, 78, 58, 92, 70],
  items: [
    { label: 'Tugas', value: '24' },
    { label: 'Kuis', value: '12' },
  ],
} as const;

/** Badge kaca (glassmorphism) mengambang — indikator kehadiran. */
export const HERO_ATTENDANCE = {
  label: 'Kehadiran',
  value: '92%',
} as const;

// ---------------------------------------------------------------------------
// Social proof — baris "Program Studi & Ekosistem" (design §5.3)
// ---------------------------------------------------------------------------

export interface PartnerItem {
  /** Nama ikon Material Symbols Outlined (monokrom/netral). */
  icon: string;
  label: string;
}

/**
 * Identitas mata kuliah & ekosistem pembelajaran (sumber data seeder, bukan
 * logo mitra eksternal). Ditampilkan monokrom seperti logo strip referensi.
 */
export const PARTNER_ITEMS: PartnerItem[] = [
  { icon: 'code', label: 'Pemrograman Web' },
  { icon: 'database', label: 'Basis Data' },
  { icon: 'terminal', label: 'Rekayasa Perangkat Lunak' },
  { icon: 'lan', label: 'Jaringan Komputer' },
  { icon: 'category', label: 'PBO' },
];

// ---------------------------------------------------------------------------
// Features — 4 kartu kolom (design §5.4)
// ---------------------------------------------------------------------------

export type FeatureTone = 'visual' | 'deep' | 'mid' | 'bright';

export interface FeatureCard {
  tone: FeatureTone;
  /** Ikon utama kartu. */
  icon: string;
  /** Ikon watermark halus di latar kartu (opsional). */
  watermark?: string;
  title: string;
  description: string;
}

export const FEATURE_CARDS: FeatureCard[] = [
  {
    tone: 'visual',
    icon: 'photo_camera',
    title: 'Ruang Kelas 16 Pertemuan',
    description:
      'Silabus terstruktur Pertemuan 1–16 dengan P-8 UTS dan P-16 UAS, lengkap dengan materi terproteksi.',
  },
  {
    tone: 'deep',
    icon: 'how_to_reg',
    watermark: 'trending_up',
    title: 'Presensi Digital & Alerts',
    description:
      'Kontrol buka/tutup sesi presensi oleh dosen, rekap kehadiran otomatis, dan ambang kelayakan ujian.',
  },
  {
    tone: 'mid',
    icon: 'dashboard',
    watermark: 'donut_large',
    title: 'Dasbor Kelas Terpadu',
    description:
      'Satu tempat untuk materi, tugas, kuis ber-timer server, dan timeline terpusat setiap kelas.',
  },
  {
    tone: 'bright',
    icon: 'insights',
    watermark: 'payments',
    title: 'Rekap Nilai & Audit Trail',
    description:
      'Penilaian transparan 0–100, ekspor CSV, dan jejak audit aktivitas penting untuk Admin.',
  },
];

// ---------------------------------------------------------------------------
// Peran — 3 kartu (target anchor nav "Peran", id="peran")
// ---------------------------------------------------------------------------

export interface RoleCard {
  badge: string;
  title: string;
  description: string;
  points: string[];
  tone: 'forest' | 'teal' | 'lime';
}

export const ROLE_CARDS: RoleCard[] = [
  {
    tone: 'forest',
    badge: 'Admin',
    title: 'Tata Kelola Sistem',
    description: 'Mengatur master data dan kebijakan pembelajaran kampus.',
    points: ['Manajemen pengguna & mata kuliah', 'Direct enrollment mahasiswa', 'Konfigurasi sistem & audit trail'],
  },
  {
    tone: 'teal',
    badge: 'Dosen',
    title: 'Pengelolaan Kelas',
    description: 'Menjalankan siklus pembelajaran satu semester penuh.',
    points: ['Kelola 16 pertemuan & materi', 'Buka/tutup presensi digital', 'Penilaian 0–100 & ekspor CSV'],
  },
  {
    tone: 'lime',
    badge: 'Mahasiswa',
    title: 'Progres Belajar',
    description: 'Mengikuti kelas dengan pengalaman belajar yang jelas.',
    points: ['Akses kelas & materi terproteksi', 'Presensi, tugas, kuis, ujian', 'Pantau kelayakan UTS/UAS'],
  },
];

// ---------------------------------------------------------------------------
// How it works — "3 langkah mudah" (design §5.5, id="alur-16-pertemuan")
// ---------------------------------------------------------------------------

export interface StepItem {
  icon: string;
  title: string;
  description: string;
}

/** Tiga langkah penggunaan LMS. */
export const STEP_ITEMS: StepItem[] = [
  {
    icon: 'login',
    title: 'Masuk & Hubungkan Akun',
    description:
      'Satu kolom identifier menerima username, email kampus, NIM, NIDN, atau NIP. Sesi dijaga access + refresh token.',
  },
  {
    icon: 'schedule',
    title: 'Presensi & Ikuti Pertemuan',
    description:
      'Akses kelas hasil direct enrollment; check-in presensi digital pada 16 pertemuan terstruktur dengan waktu server nyata.',
  },
  {
    icon: 'grading',
    title: 'Tugas, Kuis & Ujian Aman',
    description:
      'Unggah tugas tervalidasi, kerjakan kuis ber-timer server, dan ujian dengan gatekeeping kehadiran fail-closed.',
  },
];

/** Mockup kartu gelap di sisi kiri section "3 langkah" (design §5.5). */
export const CLASS_MOCKUP = {
  selectorIcon: 'school',
  selectorLabel: 'Ruang Kelas',
  balanceLabel: 'Progres Semester',
  balanceValue: '12 / 16',
  balanceHint: 'Pertemuan selesai',
  actions: ['Presensi', 'Tugas'],
} as const;

// ---------------------------------------------------------------------------
// Pricing preview (design §5.6, id="harga")
// ---------------------------------------------------------------------------

export interface PricingPlan {
  name: string;
  price: string;
  period?: string;
  description: string;
  points: string[];
  highlight?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'Mahasiswa',
    price: 'Gratis',
    description: 'Akses penuh kelas yang di-enroll oleh Admin — tanpa biaya.',
    points: ['Akses 16 pertemuan & materi', 'Presensi, tugas, kuis, ujian', 'Notifikasi & rekap nilai'],
    highlight: true,
  },
  {
    name: 'Institusi',
    price: 'Kustom',
    description: 'Untuk program studi yang mengelola banyak kelas & dosen.',
    points: ['Manajemen pengguna & peran', 'Monitoring admin & audit trail', 'Dukungan konfigurasi sistem'],
  },
];

// ---------------------------------------------------------------------------
// FAQ (id="faq")
// ---------------------------------------------------------------------------

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * FAQ ringkas halaman publik. Jawaban hanya memuat fakta produk yang
 * sudah dijamin sistem (multi-kredensial, ambang 70%, whitelist berkas,
 * direct enrollment) — tanpa janji fitur yang belum ada.
 */
export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Kredensial apa yang bisa dipakai untuk masuk?',
    answer:
      'Satu kolom identifier menerima username, email kampus, NIM (mahasiswa), NIDN (dosen), atau NIP (admin), dipadukan dengan kata sandi. Sesi dijaga access token di memori dan refresh token di sessionStorage.',
  },
  {
    question: 'Bagaimana syarat mengikuti UTS/UAS?',
    answer:
      'Kehadiran minimal 70% (ambang default dari konfigurasi sistem) menjadi syarat membuka ujian. Di bawah ambang, akses ujian terkunci dan kebijakan ditegakkan fail-closed oleh backend.',
  },
  {
    question: 'Format berkas apa yang didukung untuk materi dan tugas?',
    answer:
      'PDF, DOCX, XLSX, dan ZIP dengan ukuran maksimal 10MB. Validasi format dan ukuran dijalankan di sisi klien maupun server.',
  },
  {
    question: 'Bagaimana cara mendapatkan akses kelas?',
    answer:
      'Pendaftaran mahasiswa ke kelas dilakukan langsung oleh Admin (direct enrollment). Setelah didaftarkan, kelas langsung muncul di daftar kelas mahasiswa.',
  },
];
