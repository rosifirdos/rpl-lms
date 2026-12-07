/**
 * features/helpdesk/HelpdeskDialog.jsx
 *
 * Dialog bantuan in-app yang menjadi fallback saat portal tiket eksternal
 * belum dikonfigurasi. Menampilkan kanal kontak resmi tanpa mengarang URL,
 * sehingga tombol helpdesk selalu menghasilkan aksi yang valid.
 */
import { Button, Modal } from '../../components/ui';
import { HELPDESK_HOURS, HELPDESK_LOCATION, HELPDESK_URL } from './helpdeskConfig';

export default function HelpdeskDialog({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Hubungi IT Kampus"
      footer={
        <>
          {HELPDESK_URL && (
            <a
              href={HELPDESK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Button
                variant="filled"
                size="sm"
                icon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>}
              >
                Buka Tiket Helpdesk
              </Button>
            </a>
          )}
          <Button variant="outlined" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-space-md">
        <p>
          Unit IT Kampus siap membantu kendala teknis penggunaan E-Learning Kampus,
          termasuk masalah masuk akun, presensi, unggah tugas, dan akses materi.
        </p>

        <div className="rounded-xl border border-outline-variant/30 bg-surface-container p-space-md">
          <p className="font-label-lg text-label-lg font-semibold text-on-surface">Unit IT Kampus</p>
          <ul className="mt-1 flex flex-col gap-1 font-body-sm text-body-sm text-on-surface-variant">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">location_on</span>
              <span>{HELPDESK_LOCATION}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">schedule</span>
              <span>{HELPDESK_HOURS}</span>
            </li>
          </ul>
        </div>

        <p className="font-body-sm text-body-sm">
          Agar penanganan lebih cepat, sertakan <strong>NIM, nama, kelas</strong>, dan
          <strong> tangkapan layar</strong> kendala yang Anda alami.
        </p>
      </div>
    </Modal>
  );
}