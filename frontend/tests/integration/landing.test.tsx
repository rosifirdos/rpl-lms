/**
 * tests/integration/landing.test.tsx
 *
 * Landing page publik (redesign "ADINSY"): navbar + drawer mobile, hero dengan
 * visual kartu, logo strip, fitur, peran, 3 langkah, harga, dan FAQ. Halaman
 * statis tanpa fetch API, sehingga test merender komponen langsung dengan
 * MemoryRouter.
 */

import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from '@/features/landing/LandingPage';
import { useThemeStore } from '@/stores/themeStore';

function renderLanding() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage />
    </MemoryRouter>
  );
}

describe('LandingPage (Fase 1)', () => {
  beforeEach(() => {
    // Reset tema ke light agar class `dark` pada <html> tidak bocor antar-test.
    useThemeStore.getState().setTheme('light');
  });

  it('merender hero dengan headline dan CTA Mulai Belajar ke /login', () => {
    renderLanding();
    expect(
      screen.getByRole('heading', { level: 1, name: /pembelajaran kampus terstruktur/i })
    ).toBeInTheDocument();

    const cta = screen.getByRole('link', { name: /mulai belajar/i });
    expect(cta).toHaveAttribute('href', '/login');
  });

  it('menampilkan seluruh tautan navigasi anchor', () => {
    renderLanding();
    for (const label of ['Fitur Utama', 'Alur Belajar', 'Peran', 'FAQ']) {
      const links = screen.getAllByRole('link', { name: label });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute('href', expect.stringMatching(/^#/));
      }
    }
  });

  it('drawer mobile terbuka dan tertutup via Escape', async () => {
    const user = userEvent.setup();
    renderLanding();

    const toggle = screen.getByRole('button', { name: /buka menu navigasi/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: /tutup menu navigasi/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    // Drawer memuat tautan navigasi + CTA Masuk.
    expect(screen.getAllByRole('link', { name: 'Fitur Utama' }).length).toBeGreaterThan(0);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: /tutup menu navigasi/i })).not.toBeInTheDocument();
  });

  it('hero menampilkan pratinjau kartu mahasiswa/dosen dan widget statistik', () => {
    renderLanding();
    const visual = screen.getByRole('region', {
      name: /pratinjau antarmuka e-learning kampus/i,
    });
    // Dua kartu ilustratif (Mahasiswa & Dosen) + widget/badge mengambang.
    expect(within(visual).getAllByRole('article')).toHaveLength(2);
    expect(within(visual).getByText('Kartu Mahasiswa')).toBeInTheDocument();
    expect(within(visual).getByText('Kartu Dosen')).toBeInTheDocument();
    expect(within(visual).getByText('Statistik Belajar')).toBeInTheDocument();
    expect(within(visual).getByText('Kehadiran')).toBeInTheDocument();
  });

  it('hero menampilkan sub-headline, CTA, dan pill tag kategori', () => {
    renderLanding();
    const hero = screen.getByRole('region', { name: /pembelajaran kampus terstruktur/i });

    expect(within(hero).getByText(/e-learning terpadu/i)).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: /mulai belajar/i })).toHaveAttribute(
      'href',
      '/login'
    );
    expect(within(hero).getByRole('link', { name: /pelajari fitur/i })).toHaveAttribute(
      'href',
      '#fitur'
    );

    // Dua baris pill tag kategori (design §5.2).
    const tags = within(hero)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(tags).toEqual([
      'Presensi Digital',
      'Tugas',
      'Kuis',
      'Materi Terproteksi',
      'Nilai 0–100',
      'UTS/UAS',
    ]);
  });

  it('pengalih tema hero mengubah class dark pada <html>', async () => {
    const user = userEvent.setup();
    renderLanding();

    expect(document.documentElement).not.toHaveClass('dark');
    await user.click(screen.getByRole('button', { name: /aktifkan mode gelap/i }));
    expect(document.documentElement).toHaveClass('dark');
  });
});

describe('LandingPage (Fase 2)', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('logo strip menampilkan 5 mata kuliah/ekosistem', () => {
    renderLanding();
    const strip = screen.getByRole('region', { name: /mata kuliah dan ekosistem/i });
    expect(within(strip).getAllByRole('listitem')).toHaveLength(5);
    expect(within(strip).getByText('Pemrograman Web')).toBeInTheDocument();
  });

  it('section peran menampilkan tiga kartu Admin/Dosen/Mahasiswa', () => {
    renderLanding();
    const peran = screen.getByRole('region', { name: /peran dalam sistem/i });
    expect(
      within(peran).getByRole('heading', { level: 2, name: /satu sistem, tiga peran/i })
    ).toBeInTheDocument();
    expect(within(peran).getAllByRole('article')).toHaveLength(3);
    for (const badge of ['Admin', 'Dosen', 'Mahasiswa']) {
      expect(within(peran).getByText(badge)).toBeInTheDocument();
    }
  });

  it('grid fitur menampilkan 4 kartu dengan konten faktual LMS', () => {
    renderLanding();
    const fitur = screen.getByRole('region', { name: /fitur utama e-learning kampus/i });
    expect(within(fitur).getAllByRole('article')).toHaveLength(4);

    for (const title of [
      'Ruang Kelas 16 Pertemuan',
      'Presensi Digital & Alerts',
      'Dasbor Kelas Terpadu',
      'Rekap Nilai & Audit Trail',
    ]) {
      expect(within(fitur).getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
    }

    // Fakta produk yang dipertahankan dari desain lama (skala nilai 0–100).
    expect(within(fitur).getByText(/0–100/)).toBeInTheDocument();
  });

  it('anchor nav #fitur dan #peran kini memiliki target id', () => {
    const { container } = renderLanding();
    expect(container.querySelector('#fitur')).not.toBeNull();
    expect(container.querySelector('#peran')).not.toBeNull();
  });
});

describe('LandingPage (Fase 3)', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('alur belajar menampilkan 3 langkah bernomor', () => {
    renderLanding();
    const alur = screen.getByRole('region', { name: /alur belajar 16 pertemuan/i });
    expect(within(alur).getAllByRole('listitem')).toHaveLength(3);

    for (const title of [
      'Masuk & Hubungkan Akun',
      'Presensi & Ikuti Pertemuan',
      'Tugas, Kuis & Ujian Aman',
    ]) {
      expect(within(alur).getByRole('heading', { level: 3, name: title })).toBeInTheDocument();
    }

    expect(within(alur).getAllByText(/^Langkah \d$/)).toHaveLength(3);
  });

  it('FAQ menampilkan 4 pertanyaan', () => {
    renderLanding();
    const faq = screen.getByRole('region', { name: /pertanyaan umum/i });
    expect(
      within(faq).getByText('Kredensial apa yang bisa dipakai untuk masuk?')
    ).toBeInTheDocument();
    expect(
      within(faq).getByText('Bagaimana syarat mengikuti UTS/UAS?')
    ).toBeInTheDocument();
  });

  it('FAB bantuan mengarah ke section FAQ', () => {
    renderLanding();
    const fab = screen.getByRole('link', { name: /pusat bantuan/i });
    expect(fab).toHaveAttribute('href', '#faq');
  });

  it('footer memuat navigasi dan identitas tim', () => {
    renderLanding();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: /masuk ke lms/i })).toHaveAttribute(
      'href',
      '/login'
    );
    // Teks tim muncul di kolom informasi dan baris hak cipta.
    expect(within(footer).getAllByText(/team membangun negeri/i).length).toBeGreaterThan(0);
  });

  it('seluruh anchor nav kini memiliki target id di halaman', () => {
    const { container } = renderLanding();
    for (const id of ['fitur', 'alur-16-pertemuan', 'peran', 'faq']) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
    }
  });
});

describe('LandingPage (Fase 4 — a11y & responsif)', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('drawer memindahkan fokus ke tautan pertama saat dibuka, kembali ke hamburger saat ditutup', async () => {
    const user = userEvent.setup();
    renderLanding();

    const toggle = screen.getByRole('button', { name: /buka menu navigasi/i });
    await user.click(toggle);

    // Fokus pindah ke tautan pertama drawer ("Fitur Utama").
    expect(document.activeElement?.textContent).toBe('Fitur Utama');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: /tutup menu navigasi/i })).not.toBeInTheDocument();
    // Fokus kembali ke tombol hamburger agar navigasi keyboard tidak "hilang".
    expect(document.getElementById('landing-menu-toggle')).toHaveFocus();
  });
});

describe('LandingPage (Fase 5 — hardening)', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
  });

  it('FAQ <details> membuka dan menutup jawaban', async () => {
    const user = userEvent.setup();
    renderLanding();

    const question = screen.getByText('Kredensial apa yang bisa dipakai untuk masuk?');
    const details = question.closest('details') as HTMLDetailsElement;
    expect(details.open).toBe(false);

    await user.click(question);
    expect(details.open).toBe(true);
    // Scope ke details: frasa serupa juga dipakai langkah alur belajar.
    expect(within(details).getByText(/Satu kolom identifier menerima username/i)).toBeVisible();

    await user.click(question);
    expect(details.open).toBe(false);
  });

  it('skip link menunjuk konten utama yang menerima fokus (tabIndex -1)', () => {
    renderLanding();

    const skipLink = screen.getByRole('link', { name: /lewati ke konten utama/i });
    expect(skipLink).toHaveAttribute('href', '#konten-utama');

    const main = document.getElementById('konten-utama');
    expect(main).not.toBeNull();
    expect(main).toHaveAttribute('tabindex', '-1');
  });

  it('seluruh tautan internal menuju /login (tidak menautkan area terproteksi)', () => {
    renderLanding();
    const loginLinks = screen.getAllByRole('link', { name: /masuk/i });
    expect(loginLinks.length).toBeGreaterThan(0);
    for (const link of loginLinks) {
      expect(link.getAttribute('href')).toBe('/login');
    }
    // Tidak ada tautan ke /dashboard dari halaman publik.
    expect(screen.queryByRole('link', { name: /dashboard/i })).not.toBeInTheDocument();
  });
});
