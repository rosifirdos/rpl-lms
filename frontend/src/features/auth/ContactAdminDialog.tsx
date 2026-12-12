/**
 * features/auth/ContactAdminDialog.tsx
 *
 * Dialog arahan pemulihan kata sandi lewat administrator.
 *
 * Pemulihan kata sandi mandiri sengaja TIDAK disediakan: demi keamanan akun,
 * pengguna hanya diarahkan menghubungi administrator dan tidak dapat mengatur
 * ulang kata sandi sendiri. Alamat email administrator di bawah ini bersifat
 * contoh/mockup untuk keperluan tampilan (lihat `ADMIN_EMAIL`) — bukan alamat
 * resmi dan tidak terhubung ke akun seeder (`admin@kampus.ac.id`).
 *
 * Memakai komponen `Modal` UI kit (scrim, Escape, focus trap, atribut ARIA)
 * dengan token `landing-*` agar selaras dengan tampilan halaman login.
 */

import { Modal } from '../../components/ui';

/**
 * Alamat email administrator yang menangani reset kata sandi.
 *
 * Catatan: nilai ini adalah contoh/mockup untuk keperluan tampilan, bukan
 * alamat resmi. Ganti dengan alamat administrator sungguhan sebelum dipakai
 * di lingkungan produksi.
 */
export const ADMIN_EMAIL = 'admin@lms.id';

interface ContactAdminDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ContactAdminDialog({ open, onClose }: ContactAdminDialogProps) {
  const mailtoHref = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(
    'Permintaan Reset Kata Sandi E-Learning Kampus'
  )}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pemulihan Kata Sandi"
      className="border-landing-hairline bg-landing-surface text-landing-text"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-landing-hairline px-4 text-sm font-semibold text-landing-text-muted transition-colors hover:border-landing-muted hover:text-landing-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
          >
            Tutup
          </button>
          <a
            href={mailtoHref}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-landing-lime px-5 text-sm font-semibold text-landing-ink transition-colors hover:bg-landing-lime-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              mail
            </span>
            Hubungi Admin
          </a>
        </>
      }
    >
      <div className="flex flex-col gap-4 text-landing-text">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-landing-lime/20 text-landing-forest-soft">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              lock_reset
            </span>
          </span>
          <p className="text-sm leading-relaxed text-landing-text-muted">
            Demi keamanan akun dan data akademik,{' '}
            <strong className="text-landing-text">
              pemulihan kata sandi tidak dapat dilakukan sendiri
            </strong>{' '}
            melalui halaman ini. Pengaturan ulang kata sandi hanya dapat dilakukan oleh
            administrator.
          </p>
        </div>

        <div className="rounded-2xl border border-landing-hairline bg-landing-canvas p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-landing-forest-soft">
            Langkah yang perlu dilakukan
          </p>
          <ol className="mt-2 flex flex-col gap-2 text-sm text-landing-text-muted">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-landing-forest text-[11px] font-bold text-landing-lime">
                1
              </span>
              <span>Hubungi administrator E-Learning Kampus melalui email di bawah ini.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-landing-forest text-[11px] font-bold text-landing-lime">
                2
              </span>
              <span>
                Sertakan username / NIM / NIDN / NIP serta alasan permintaan Anda agar
                diproses lebih cepat.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-landing-forest text-[11px] font-bold text-landing-lime">
                3
              </span>
              <span>
                Administrator akan mengatur ulang kata sandi dan memberi Anda kata sandi
                sementara untuk masuk.
              </span>
            </li>
          </ol>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-landing-hairline p-4">
          <span className="material-symbols-outlined text-[20px] text-landing-forest-soft" aria-hidden="true">
            alternate_email
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-landing-text-muted">
              Email Administrator
            </span>
            <a
              href={mailtoHref}
              className="text-sm font-semibold text-landing-forest-soft transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-forest"
            >
              {ADMIN_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
}
