/**
 * utils/dateRange.js
 *
 * Utilitas batas rentang tanggal untuk filter berbasis tanggal (mis. audit log).
 *
 * Tanggal tanpa jam (`YYYY-MM-DD`) diperlakukan sebagai hari kalender WIB
 * (Asia/Jakarta, UTC+07:00) agar konsisten dengan waktu yang ditampilkan UI.
 * Nilai ISO lengkap dengan offset tetap dihormati apa adanya.
 */

/** Offset zona waktu acuan aplikasi (WIB, tanpa DST). */
export const APP_TIMEZONE_OFFSET = '+07:00';

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Resolusi pasangan rentang dari nama kanonik dan alias.
 *
 * `startDate`/`endDate` diprioritaskan; `from`/`to` menjadi cadangan bila
 * kanonik tidak dikirim. Nilai string kosong dianggap tidak ada.
 *
 * @param {{ startDate?: string, endDate?: string, from?: string, to?: string }} filters
 * @returns {{ start: string|null, end: string|null }}
 */
export function resolveDateRange({ startDate, endDate, from, to } = {}) {
  return {
    start: startDate || from || null,
    end: endDate || to || null,
  };
}

/**
 * Ubah nilai filter tanggal menjadi objek `Date` batas rentang.
 *
 * - `YYYY-MM-DD` → awal/akhir hari kalender WIB.
 * - Nilai lain yang dapat di-parse (mis. ISO dengan offset) → apa adanya.
 *
 * @param {string|Date|null|undefined} value nilai filter tanggal
 * @param {{ endOfDay?: boolean }} [options] `endOfDay` memilih 23:59:59.999
 * @returns {Date|null} batas tanggal, atau `null` bila nilai kosong
 */
export function parseDateRangeBoundary(value, { endOfDay = false } = {}) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;

  const raw = String(value).trim();
  if (raw === '') return null;

  if (DATE_ONLY_PATTERN.test(raw)) {
    const time = endOfDay ? '23:59:59.999' : '00:00:00.000';
    return new Date(`${raw}T${time}${APP_TIMEZONE_OFFSET}`);
  }

  return new Date(raw);
}
