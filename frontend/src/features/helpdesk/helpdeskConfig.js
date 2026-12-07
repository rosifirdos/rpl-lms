/**
 * features/helpdesk/helpdeskConfig.js
 *
 * Satu sumber kebenaran untuk tujuan Helpdesk IT. Tautan portal tiket asli
 * dapat dikonfigurasi lewat env `VITE_HELPDESK_URL` (lihat frontend/.env.example).
 *
 * Bila env belum diisi, UI TIDAK menautkan ke domain placeholder yang tidak
 * terdaftar. Sebagai gantinya, pengguna diarahkan ke dialog bantuan in-app yang
 * menampilkan kanal kontak resmi yang sudah diketahui (lokasi & jam layanan).
 */

const rawUrl = import.meta.env.VITE_HELPDESK_URL;

/** URL portal helpdesk eksternal; string kosong bila belum dikonfigurasi. */
export const HELPDESK_URL =
  typeof rawUrl === 'string' && rawUrl.trim().length > 0 ? rawUrl.trim() : '';

/** Informasi kontak yang ditampilkan pada dialog bantuan in-app. */
export const HELPDESK_LOCATION = 'Unit IT Kampus, Gedung B Lantai 2';
export const HELPDESK_HOURS = 'Senin–Jumat, 08.00–16.00 WIB';