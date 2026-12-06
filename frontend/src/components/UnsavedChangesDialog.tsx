/**
 * components/UnsavedChangesDialog.tsx
 *
 * Dialog konfirmasi untuk perubahan yang belum disimpan. Dipakai bersama oleh
 * form biodata (`ProfilePage`) dan editor tugas (`AssignmentFormPage`) dengan
 * menerima guard dari `useUnsavedChanges`. Hanya UI — logika guard ada di hook.
 */
import { ConfirmDialog } from './ui';
import type { UnsavedChangesGuard } from '../hooks/useUnsavedChanges';

export interface UnsavedChangesDialogProps {
  guard: UnsavedChangesGuard;
  title?: string;
  description?: string;
}

export function UnsavedChangesDialog({
  guard,
  title = 'Perubahan belum disimpan',
  description = 'Anda memiliki perubahan yang belum disimpan. Yakin ingin meninggalkan halaman ini?',
}: UnsavedChangesDialogProps) {
  return (
    <ConfirmDialog
      open={guard.blockedPath !== null}
      title={title}
      description={description}
      confirmLabel="Ya, tinggalkan"
      cancelLabel="Tetap di sini"
      onConfirm={guard.confirmNavigation}
      onCancel={guard.cancelNavigation}
    />
  );
}
