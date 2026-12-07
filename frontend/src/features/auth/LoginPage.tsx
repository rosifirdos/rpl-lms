/**
 * features/auth/LoginPage.tsx
 *
 * Halaman masuk terhubung `POST /auth/login` (Fase 1):
 * - Identifier tunggal: username / email / NIM / NIDN / NIP.
 * - Show/hide password, remember me (prefill identifier), loading, disable submit.
 * - Error 401 (kredensial salah) & 403 (akun INACTIVE/SUSPENDED) memakai
 *   pesan khusus dari backend.
 * - Notifikasi kontekstual: `?expired=1` (sesi berakhir) dan `?reset=1`
 *   (kata sandi berhasil diatur ulang).
 * - Setelah sukses: kembali ke halaman asal (`location.state.from`) atau
 *   `/dashboard` — dasbor merender komponen sesuai peran sesi.
 *
 * Tampilan mengikuti bahasa visual landing page publik (`/`):
 * - Kanvas `landing-canvas` hangat dengan gumpalan gradasi lime/teal.
 * - Header brand geometrik + pengalih tema bergaya landing.
 * - Kolom kiri bernuansa hero, kolom kanan kartu form bertepi tipis.
 * - Tautan "Kembali ke halaman utama" di atas judul kartu form.
 * - Aksen lime untuk CTA utama dan token `landing-*` agar selaras dengan
 *   navbar, hero, dan footer landing — termasuk di mode gelap.
 */

import { useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../providers/AuthProvider';
import { loginSchema, type LoginFormValues } from '../../lib/validation';
import { HttpApiError } from '../../types/api';
import { cn } from '../../utils/cn';
import { BrandMark, LandingThemeToggle } from '../landing/components/LandingNavbar';
import { HERO_TAG_ROWS } from '../landing/landingContent';
import ContactAdminDialog from './ContactAdminDialog';

const REMEMBER_IDENTIFIER_KEY = 'elearning.identifier';

/** Kelas dasar input bergaya kanvas landing. */
const FIELD_BASE =
  'h-12 w-full rounded-xl border bg-landing-canvas px-3.5 font-landing text-sm text-landing-text placeholder:text-landing-text-muted/60 transition-colors focus:outline-2 focus:outline-offset-0 focus:outline-landing-forest disabled:opacity-50';

const LABEL_CLASSES = 'text-[13px] font-semibold text-landing-text-muted';

/** Kotak notifikasi netral/sukses di atas form. */
const NOTICE_CLASSES =
  'flex items-start gap-2.5 rounded-xl border border-landing-lime/40 bg-landing-lime/10 px-3.5 py-3 text-sm text-landing-text';

export default function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showPasswordHelp, setShowPasswordHelp] = useState(false);
  const [formError, setFormError] = useState('');
  const identifierId = useId();
  const passwordId = useId();

  const from = (location.state as { from?: string } | null)?.from;
  const expired = searchParams.get('expired') === '1';
  const resetSuccess = searchParams.get('reset') === '1';
  const passwordChanged = searchParams.get('password_changed') === '1';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  // Prefill identifier bila pengguna memilih "Ingat saya" sebelumnya.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_IDENTIFIER_KEY);
      if (saved) {
        setValue('identifier', saved);
        setRemember(true);
      }
    } catch {
      /* localStorage tidak tersedia */
    }
  }, [setValue]);

  // Sudah login? Langsung ke tujuan.
  if (status === 'authenticated' && !expired) {
    return <Navigate to={from ?? '/dashboard'} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setFormError('');
    try {
      await login(values);
      try {
        if (remember) {
          window.localStorage.setItem(REMEMBER_IDENTIFIER_KEY, values.identifier);
        } else {
          window.localStorage.removeItem(REMEMBER_IDENTIFIER_KEY);
        }
      } catch {
        /* storage tidak tersedia */
      }
      navigate(from ?? '/dashboard', { replace: true });
    } catch (error) {
      const apiError = error instanceof HttpApiError ? error : null;
      if (apiError?.status === 403) {
        // Pesan khusus backend untuk akun INACTIVE/SUSPENDED.
        setFormError(apiError.message);
      } else if (apiError?.status === 401) {
        setFormError(apiError.message || 'Kredensial tidak valid: username/email/NIM/NIDN atau password salah');
      } else if (apiError && apiError.status >= 500) {
        setFormError('Server sedang bermasalah. Coba beberapa saat lagi.');
      } else if (apiError && apiError.status === 0) {
        setFormError('Tidak dapat menghubungi server. Periksa koneksi Anda.');
      } else {
        setFormError(apiError?.message || 'Login gagal. Periksa kredensial Anda.');
      }
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-landing-canvas font-landing text-landing-text">
      {/* Gumpalan gradasi latar — dekoratif, senada dengan hero landing. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        <span className="absolute -left-28 top-0 h-80 w-80 rounded-full bg-landing-lime/20 blur-3xl motion-safe:animate-landing-blob" />
        <span className="absolute -right-16 top-1/3 h-96 w-96 rounded-full bg-landing-teal/10 blur-3xl motion-safe:animate-landing-blob [animation-delay:4s]" />
      </div>

      {/* Header minimal: brand + pengalih tema (gaya navbar landing). */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-space-sm px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
          aria-label="E-Learning Kampus — kembali ke halaman utama"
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

        <LandingThemeToggle />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 items-center px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Kolom kiri — sapaan & ringkasan, hanya di layar lebar. */}
          <div className="hidden flex-col items-start lg:flex">
            <h1 className="text-display-landing text-landing-text">
              Selamat datang kembali di{' '}
              <span className="text-landing-forest-soft">
                <span className="whitespace-nowrap">E-Learning</span> Kampus
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-landing-text-muted">
              Masuk untuk melanjutkan 16 pertemuan terstruktur, materi terproteksi,
              presensi digital, tugas, kuis ber-timer, serta gatekeeping UTS/UAS
              berbasis kehadiran.
            </p>

            <div className="mt-7 flex flex-col gap-2.5">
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

            <hr className="mt-8 w-full max-w-xl border-landing-hairline" />

            <p className="mt-5 flex items-center gap-2 text-sm text-landing-text-muted">
              <span
                className="material-symbols-outlined text-[18px] text-landing-forest-soft"
                aria-hidden="true"
              >
                verified_user
              </span>
              Akses aman untuk Admin, Dosen, dan Mahasiswa.
            </p>
          </div>

          {/* Kolom kanan — kartu form masuk. */}
          <div className="w-full">
            <div className="mx-auto w-full max-w-md rounded-3xl border border-landing-hairline bg-landing-surface p-6 shadow-xl sm:p-8">
              <Link
                to="/"
                className="mb-5 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg text-[13px] font-semibold text-landing-text-muted transition-colors hover:text-landing-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
                Kembali ke halaman utama
              </Link>

              <div className="mb-6">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-landing-forest text-landing-lime"
                >
                  <span className="material-symbols-outlined text-[26px]">school</span>
                </span>
                <h2 className="mt-4 text-2xl font-bold tracking-tight text-landing-text">
                  Masuk ke akun Anda
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-landing-text-muted">
                  Gunakan username, email kampus, NIM, NIDN, atau NIP yang terdaftar.
                </p>
              </div>

              {expired && (
                <div role="status" className={cn(NOTICE_CLASSES, 'mb-4')}>
                  <span
                    className="material-symbols-outlined mt-0.5 text-[20px] text-landing-forest-soft"
                    aria-hidden="true"
                  >
                    schedule
                  </span>
                  <span>Sesi Anda telah berakhir. Silakan masuk kembali untuk melanjutkan.</span>
                </div>
              )}
              {resetSuccess && (
                <div role="status" className={cn(NOTICE_CLASSES, 'mb-4')}>
                  <span
                    className="material-symbols-outlined mt-0.5 text-[20px] text-landing-forest-soft"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>
                    Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru Anda.
                  </span>
                </div>
              )}
              {passwordChanged && (
                <div role="status" className={cn(NOTICE_CLASSES, 'mb-4')}>
                  <span
                    className="material-symbols-outlined mt-0.5 text-[20px] text-landing-forest-soft"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>
                    Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.
                  </span>
                </div>
              )}

              {formError && (
                <div
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-3 text-sm text-danger-ink"
                  role="alert"
                >
                  <span className="material-symbols-outlined mt-0.5 text-[20px]" aria-hidden="true">
                    error
                  </span>
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={identifierId} className={LABEL_CLASSES}>
                    Username / Email / NIM / NIDN / NIP
                  </label>
                  <input
                    id={identifierId}
                    type="text"
                    placeholder="cth: dimas.arya atau email kampus"
                    autoComplete="username"
                    aria-invalid={errors.identifier ? true : undefined}
                    aria-describedby={errors.identifier ? `${identifierId}-error` : undefined}
                    className={cn(
                      FIELD_BASE,
                      errors.identifier
                        ? 'border-danger-solid'
                        : 'border-landing-hairline hover:border-landing-muted'
                    )}
                    {...register('identifier')}
                  />
                  {errors.identifier && (
                    <p id={`${identifierId}-error`} role="alert" className="text-xs text-danger-ink">
                      {errors.identifier.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor={passwordId} className={LABEL_CLASSES}>
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id={passwordId}
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      aria-invalid={errors.password ? true : undefined}
                      aria-describedby={errors.password ? `${passwordId}-error` : undefined}
                      className={cn(
                        FIELD_BASE,
                        'pr-11',
                        errors.password
                          ? 'border-danger-solid'
                          : 'border-landing-hairline hover:border-landing-muted'
                      )}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-landing-text-muted transition-colors hover:text-landing-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-landing-forest"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  {errors.password && (
                    <p id={`${passwordId}-error`} role="alert" className="text-xs text-danger-ink">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-landing-text-muted">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-landing-hairline accent-landing-lime-deep"
                    />
                    Ingat saya
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPasswordHelp(true)}
                    aria-haspopup="dialog"
                    className="text-sm font-semibold text-landing-forest-soft transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-landing-lime px-6 text-sm font-semibold text-landing-ink shadow-sm transition-[background-color,box-shadow,transform] duration-200 hover:bg-landing-lime-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest disabled:pointer-events-none disabled:opacity-60 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
                >
                  {isSubmitting && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-landing-ink/30 border-t-landing-ink"
                    />
                  )}
                  {isSubmitting ? 'Memproses…' : 'Masuk'}
                </button>
              </form>

              <div className="mt-6 border-t border-landing-hairline pt-4">
                <p className="text-center text-xs leading-relaxed text-landing-text-muted">
                  Belum memiliki akun? Hubungi administrator program studi untuk
                  pendaftaran.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Arahan pemulihan kata sandi lewat administrator (tanpa alur mandiri). */}
      <ContactAdminDialog
        open={showPasswordHelp}
        onClose={() => setShowPasswordHelp(false)}
      />
    </div>
  );
}