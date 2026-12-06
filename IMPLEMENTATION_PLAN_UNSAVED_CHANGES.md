# Rencana Implementasi — Peringatan Perubahan Belum Disimpan (`useUnsavedChanges`)

> Tujuan: menampilkan peringatan `beforeunload` (reload / tutup tab / ganti halaman)
> pada **Form Biodata** (`ProfilePage`) dan **Editor Tugas** (`AssignmentFormPage`)
> saat ada perubahan yang belum disimpan, memakai **satu hook bersama** bernama
> `useUnsavedChanges`.

---

## 1. Ruang Lingkup

| Target | Berkas | Sumber status "kotor" |
|---|---|---|
| Form biodata | `frontend/src/features/profile/ProfilePage.tsx` | `biodataForm.formState.isDirty` (React Hook Form) |
| Editor tugas | `frontend/src/features/tugas/AssignmentFormPage.tsx` | snapshot nilai awal + `useState` (tanpa RHF) |

Di luar cakupan (boleh jadi backlog):
- Editor kuis (`QuizEditorPage`) — bisa memakai hook yang sama nanti.
- Blokir tombol back/forward browser — tidak mungkin dengan `<BrowserRouter>`
  (tanpa data router / `useBlocker`). Sudah tercatat di `IMPLEMENTATION_PLAN_MVP4_FRONTEND.md` baris 370.

---

## 2. Prinsip Desain

1. **Satu hook** `frontend/src/hooks/useUnsavedChanges.ts` yang menangani:
   - listener `beforeunload`,
   - (opsional) intersepsi klik tautan internal via dialog konfirmasi,
   - API navigasi programatik agar tombol "Kembali" juga ikut ter-guard.
2. Komponen hanya menghitung satu boolean `dirty`/`when`; logika guard tidak
   diduplikasi di tiap halaman.
3. Guard **nonaktif otomatis** setelah simpan sukses (karena navigasi sukses
   dilakukan secara programatik dan komponen di-unmount), sehingga tidak
   memblokir alur normal.
4. Meniru pola yang sudah ada di `AttemptWorkspace.tsx` (baris 228–264) agar
   konsisten, tetapi diekstrak menjadi hook reusable alih-alih inline.

---

## 3. Desain Hook

**Berkas baru:** `frontend/src/hooks/useUnsavedChanges.ts`

```ts
export interface UseUnsavedChangesOptions {
  /** true saat ada perubahan yang belum disimpan. */
  when: boolean;
  /** Matikan total (mis. saat submit sukses). Default true. */
  enabled?: boolean;
  /** Intersepsi klik tautan internal + dialog. Default true. */
  interceptLinks?: boolean;
}

export interface UnsavedChangesGuard {
  /** Path internal yang tertahan; non-null → tampilkan dialog. */
  blockedPath: string | null;
  /** Navigasi programatik yang tetap menghormati guard. */
  requestNavigation: (to: string) => void;
  /** Lanjutkan ke blockedPath. */
  confirmNavigation: () => void;
  /** Batal, tetap di halaman. */
  cancelNavigation: () => void;
}

export function useUnsavedChanges(
  options: UseUnsavedChangesOptions
): UnsavedChangesGuard;
```

Perilaku:

- **`beforeunload`** — saat `enabled && when`:
  ```ts
  const onBeforeUnload = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    event.returnValue = '';   // kompatibilitas browser lama
    return '';
  };
  window.addEventListener('beforeunload', onBeforeUnload);
  ```
  Cleanup saat `when` berubah / unmount.

- **Intersepsi tautan internal** (capture-phase `click` pada `document`):
  abaikan `defaultPrevented`, klik non-kiri, dan modifier
  (`meta/ctrl/shift/alt`); ambil `a[href]` terdekat; hanya tangani `href`
  yang diawali `/` dan bukan URL saat ini; `preventDefault()` lalu
  `setBlockedPath(href)`.

- **`requestNavigation(to)`** — bila tidak aktif → `navigate(to)`;
  bila aktif → `setBlockedPath(to)`. Dipakai untuk tombol "Kembali" agar
  tidak melewati guard.

- **`confirmNavigation()`** → navigasi ke `blockedPath` lalu reset;
  **`cancelNavigation()`** → reset saja.

Dokumentasi header hook mengikuti gaya berkas lain (JSDoc singkat + alasan).

---

## 4. Integrasi

### 4.1 Form Biodata — `ProfilePage.tsx`

- Tambah: `const guard = useUnsavedChanges({ when: activeTab === 'biodata' && biodataForm.formState.isDirty });`
  - Alternatif: guard aktif selama biodata kotor (walau pindah tab) — pilih
    `biodataForm.formState.isDirty` saja jika ingin data tak hilang saat pindah tab.
- Pada `updateProfileMutation.onSuccess`, tambahkan
  `biodataForm.reset({ full_name: ..., phone: ..., bio: ... })` (atau reset
  dari `updated`) agar `isDirty` langsung kembali `false`.
- Render satu `<ConfirmDialog>` dari `components/ui`:
  ```tsx
  <ConfirmDialog
    open={guard.blockedPath !== null}
    title="Perubahan belum disimpan"
    description="Anda memiliki perubahan biodata yang belum disimpan. Yakin ingin meninggalkan halaman ini?"
    confirmLabel="Ya, tinggalkan"
    cancelLabel="Tetap di sini"
    onConfirm={guard.confirmNavigation}
    onCancel={guard.cancelNavigation}
  />
  ```
- Guard hanya mencakup tab **biodata**; tab Keamanan tidak di-guard
  (alur force-logout setelah ganti sandi tetap berjalan mulus).

### 4.2 Editor Tugas — `AssignmentFormPage.tsx`

Karena pakai `useState` (bukan RHF), hitung `dirty` dengan snapshot awal:

- Tambah state `const [initial, setInitial] = useState<AssignmentSnapshot | null>(() => isEdit ? null : BLANK_SNAPSHOT);`
- Di `useEffect` hidrasi (baris 71–81), setelah set nilai, `setInitial({ title: data.title, instructions: data.instructions ?? '', weight: String(data.weight_percentage), dueDate: toDatetimeLocal(data.due_date), allowLate: data.allow_late, isPublished: data.is_published });`
- Hitung:
  ```ts
  const isDirty = initial !== null && (
    title !== initial.title ||
    instructions !== initial.instructions ||
    weight !== initial.weight ||
    dueDate !== initial.dueDate ||
    allowLate !== initial.allowLate ||
    assignmentIsPublished !== initial.isPublished ||
    file !== null ||
    replaceFile
  );
  ```
- `const guard = useUnsavedChanges({ when: isDirty });`
- Ubah tombol **Kembali** (baris 220) dan tombol kembali pada state error
  (baris 257–259) dari `navigate(...)` menjadi `guard.requestNavigation(...)`.
- Render `<ConfirmDialog>` kedua (terpisah dari `confirmEditOpen` yang sudah ada):
  sama seperti biodata, dengan deskripsi untuk tugas.
- Setelah submit sukses halaman navigasi keluar (unmount) → guard bersih
  otomatis; tidak perlu reset manual.

### 4.3 (Opsional) Komponen dialog bersama

Agar markup dialog tidak diduplikasi, opsi ringan: komponen
`frontend/src/components/UnsavedChangesDialog.tsx` yang membungkus
`ConfirmDialog` + menerima `guard`. Tetap "satu hook"; komponen hanya UI.

---

## 5. Ringkasan Perubahan Berkas

| Berkas | Aksi |
|---|---|
| `frontend/src/hooks/useUnsavedChanges.ts` | **Baru** — hook bersama |
| `frontend/src/features/profile/ProfilePage.tsx` | Pakai hook + `reset` onSuccess + `ConfirmDialog` |
| `frontend/src/features/tugas/AssignmentFormPage.tsx` | Snapshot dirty + pakai hook + `requestNavigation` + `ConfirmDialog` |
| `frontend/src/components/UnsavedChangesDialog.tsx` | *(opsional)* |
| `frontend/tests/unit/useUnsavedChanges.test.tsx` | **Baru** — unit hook |
| `frontend/tests/integration/profile.test.tsx` | Tambah kasus guard |
| `frontend/tests/integration/assignments.test.tsx` | Tambah kasus guard |

---

## 6. Pengujian

**Unit — `useUnsavedChanges.test.tsx`** (jsdom + `MemoryRouter`):
- `when=true` → dispatch `new Event('beforeunload', { cancelable: true })`
  ⇒ `defaultPrevented === true`; `when=false` ⇒ `false`.
- Klik tautan internal saat aktif → `blockedPath` terisi & event ter-`preventDefault`.
- `confirmNavigation()` → navigasi terjadi, `blockedPath` null.
- `cancelNavigation()` → tetap di halaman.
- `requestNavigation()` saat tidak aktif → langsung navigasi.
- Klik non-kiri / dengan `ctrlKey` tidak diintersepsi.

**Integrasi:**
- `profile.test.tsx`: isi "Nama Lengkap" → `beforeunload` tercekik; setelah
  "Simpan" sukses → `isDirty` bersih (tidak lagi tercekik).
- `assignments.test.tsx`: ubah judul pada mode edit / buat → `beforeunload`
  tercekik; klik "Kembali" memunculkan dialog konfirmasi.

**Perintah verifikasi:**
```
cd frontend
npm run typecheck
npm run test
npm run build
```
(Jalankan suite per kelompok berkas bila suite paralel penuh flaky — sesuai
catatan pada `IMPLEMENTATION_PLAN_MVP4_FRONTEND.md`.)

---

## 7. Risiko & Batasan

- **Tombol back/forward browser** tidak bisa diblokir (`BrowserRouter`, tanpa
  `useBlocker`) — hanya `beforeunload` + tautan internal. Terima sebagai known
  limitation (sudah didokumentasikan).
- **`isDirty` RHF dengan opsi `values`**: perlu dipastikan reset setelah simpan;
  karena itu `biodataForm.reset(...)` ditambahkan di `onSuccess`.
- **Perbandingan snapshot editor tugas** memakai nilai string (`weight`,
  `dueDate`) agar konsisten dengan input; hindari normalisasi yang
  memicu false-positive.
- Guard harus **tidak** menghalangi navigasi sukses setelah submit
  (dijamin karena navigasi sukses programatik dan `when` menjadi false saat
  unmount).

---

## 8. Urutan Pengerjaan (Checklist)

1. [x] Buat hook `useUnsavedChanges` + JSDoc.
2. [x] Integrasi di `ProfilePage` (dirty + reset + dialog).
3. [x] Integrasi di `AssignmentFormPage` (snapshot + `requestNavigation` + dialog).
4. [x] Ekstrak `UnsavedChangesDialog`.
5. [x] Unit test hook.
6. [x] Integrasi test profile & assignments.
7. [x] `npm run typecheck` / `test` / `build`.
8. [x] Catat entri changelog bila repo memakai tabel riwayat pengerjaan.

## 9. Status

**Selesai.** Hasil verifikasi:
- `npm run typecheck` ✓
- `npm run test` ✓ 624/624 (60 berkas; +9 unit `useUnsavedChanges`, +4 integrasi guard)
- `npm run build` ✓

Perubahan:
- Baru: `frontend/src/hooks/useUnsavedChanges.ts`, `frontend/src/components/UnsavedChangesDialog.tsx`, `frontend/tests/unit/useUnsavedChanges.test.tsx`.
- Diubah: `frontend/src/features/profile/ProfilePage.tsx`, `frontend/src/features/tugas/AssignmentFormPage.tsx`, `frontend/tests/integration/profile.test.tsx`, `frontend/tests/integration/assignments.test.tsx`.
