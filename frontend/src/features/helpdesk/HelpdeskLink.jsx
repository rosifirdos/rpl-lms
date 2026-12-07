/**
 * features/helpdesk/HelpdeskLink.jsx
 *
 * Tautan bantuan yang selalu berfungsi:
 * - Bila `VITE_HELPDESK_URL` dikonfigurasi → tautan eksternal ke portal tiket.
 * - Bila belum → tombol yang membuka dialog bantuan in-app (bukan domain mati).
 *
 * Meneruskan `className` apa adanya sehingga bisa dipakai ulang di Sidebar,
 * halaman Panduan Belajar, maupun halaman lupa kata sandi tanpa merusak gaya.
 */
import { useState } from 'react';
import HelpdeskDialog from './HelpdeskDialog';
import { HELPDESK_URL } from './helpdeskConfig';

export default function HelpdeskLink({ className, children, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const content = children ?? 'Hubungi Helpdesk IT Kampus';

  if (HELPDESK_URL) {
    return (
      <a
        href={HELPDESK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={ariaLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
      >
        {content}
      </button>
      <HelpdeskDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}