/**
 * hooks/useUnsavedChanges.ts
 *
 * Guard tunggal untuk perubahan yang belum disimpan:
 * - `beforeunload` (reload / tutup tab / ganti halaman) selama `when` aktif.
 * - Intersepsi klik tautan internal (opsional) → memunculkan dialog konfirmasi
 *   lewat `blockedPath`.
 * - `requestNavigation(to)` untuk navigasi programatik (mis. tombol "Kembali")
 *   agar tetap menghormati guard, alih-alih memanggil `navigate` langsung.
 *
 * Pola ini diekstrak dari `AttemptWorkspace` (kuis) agar form biodata dan
 * editor tugas memakai satu implementasi. Aplikasi memakai `<BrowserRouter>`
 * (non data-router) sehingga `useBlocker` tidak tersedia; tombol back/forward
 * browser tidak dapat dicegat — hanya `beforeunload` + tautan internal.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export interface UseUnsavedChangesOptions {
  /** true saat ada perubahan yang belum disimpan. */
  when: boolean;
  /** Matikan seluruh guard (mis. saat submit sukses). Default true. */
  enabled?: boolean;
  /** Intersepsi klik tautan internal + dialog. Default true. */
  interceptLinks?: boolean;
}

export interface UnsavedChangesGuard {
  /** Path internal yang tertahan; non-null → tampilkan dialog konfirmasi. */
  blockedPath: string | null;
  /** Navigasi programatik yang tetap menghormati guard. */
  requestNavigation: (to: string) => void;
  /** Lanjutkan navigasi ke `blockedPath`. */
  confirmNavigation: () => void;
  /** Batal — tetap di halaman. */
  cancelNavigation: () => void;
}

export function useUnsavedChanges({
  when,
  enabled = true,
  interceptLinks = true,
}: UseUnsavedChangesOptions): UnsavedChangesGuard {
  const navigate = useNavigate();
  const active = enabled && when;
  const [blockedPath, setBlockedPath] = useState<string | null>(null);

  // Simpan status aktif di ref agar callback stabil tidak memakai nilai basi.
  const activeRef = useRef(active);
  activeRef.current = active;

  // Peringatan meninggalkan halaman (reload / tutup tab / ketik URL).
  useEffect(() => {
    if (!active) return undefined;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [active]);

  const requestNavigation = useCallback(
    (to: string) => {
      if (!activeRef.current) {
        navigate(to);
        return;
      }
      setBlockedPath(to);
    },
    [navigate]
  );

  // Cegah navigasi keluar lewat tautan internal. Capture-phase agar berjalan
  // sebelum handler React, dengan mengabaikan klik bermodifier / non-kiri.
  useEffect(() => {
    if (!active || !interceptLinks) return undefined;
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      const href = anchor.getAttribute('href') ?? '';
      if (!href.startsWith('/')) return;
      const current = `${window.location.pathname}${window.location.search}`;
      if (href === current) return;
      event.preventDefault();
      setBlockedPath(href);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [active, interceptLinks]);

  const confirmNavigation = useCallback(() => {
    const to = blockedPath;
    setBlockedPath(null);
    if (to) navigate(to);
  }, [blockedPath, navigate]);

  const cancelNavigation = useCallback(() => setBlockedPath(null), []);

  return { blockedPath, requestNavigation, confirmNavigation, cancelNavigation };
}
