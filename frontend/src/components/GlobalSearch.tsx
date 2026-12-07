/**
 * components/GlobalSearch.tsx
 *
 * Komponen pencarian global di header — tampil pada seluruh dasbor
 * (mahasiswa, dosen, admin). Perilaku:
 *
 * - Mengetik ≥ 2 karakter memicu `GET /api/search` (debounce 300 ms).
 *   Backend membatasi hasil sesuai peran, jadi klien tidak perlu menyaring
 *   ulang data sensitif.
 * - Hasil dikelompokkan per jenis (kelas, materi, tugas, kuis, ujian, serta
 *   pengguna/mata kuliah khusus admin) dan dapat dipilih dengan klik atau
 *   keyboard (↑/↓/Enter/Escape).
 * - Di layar < 768px input berubah menjadi tombol ikon yang membuka panel
 *   pencarian di bawah header, sehingga fitur tetap dapat digunakan di ponsel.
 * - Ctrl+K / Cmd+K memfokuskan input dari halaman mana pun.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGlobalSearch } from '../hooks/queries/useGlobalSearch';
import { COMPACT_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import type { SearchResult, SearchResultType } from '../types/search';

const TYPE_META: Record<SearchResultType, { label: string; icon: string }> = {
  class: { label: 'Kelas', icon: 'class' },
  material: { label: 'Materi', icon: 'description' },
  assignment: { label: 'Tugas', icon: 'assignment' },
  quiz: { label: 'Kuis', icon: 'quiz' },
  exam: { label: 'Ujian', icon: 'history_edu' },
  user: { label: 'Pengguna', icon: 'person' },
  course: { label: 'Mata Kuliah', icon: 'menu_book' },
};

/** Urutan tampilan kelompok hasil. */
const TYPE_ORDER: SearchResultType[] = [
  'class',
  'material',
  'assignment',
  'quiz',
  'exam',
  'user',
  'course',
];

const INPUT_LABEL = 'Cari kelas, materi, tugas, kuis, atau ujian';

export default function GlobalSearch() {
  const navigate = useNavigate();
  const isCompact = useMediaQuery(COMPACT_QUERY);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebouncedValue(query, 300);
  const { data, isFetching, isError, error } = useGlobalSearch(debouncedQuery);
  const results = data?.results ?? [];

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showPanel = open && debouncedQuery.trim().length >= 2;

  const groups = useMemo(
    () =>
      TYPE_ORDER.map((type) => ({
        type,
        items: results.filter((result) => result.type === type),
      })).filter((group) => group.items.length > 0),
    [results]
  );

  const flatResults = useMemo(
    () => groups.flatMap((group) => group.items),
    [groups]
  );

  // Reset pilihan keyboard saat kata kunci berubah.
  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery]);

  // Tutup panel saat berpindah antara mode desktop/mobile.
  useEffect(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, [isCompact]);

  // Klik di luar komponen menutup panel.
  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // Pintasan Ctrl+K / Cmd+K dari halaman mana pun.
  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleSelect = (result: SearchResult) => {
    navigate(result.link);
    setQuery('');
    setActiveIndex(-1);
    setOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!showPanel || flatResults.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatResults.length - 1 : prev - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = flatResults[activeIndex >= 0 ? activeIndex : 0];
      if (target) handleSelect(target);
    }
  };

  const panel = (
    <div
      role="listbox"
      aria-label="Hasil pencarian"
      className="max-h-[70vh] overflow-y-auto py-1"
    >
      {isFetching && results.length === 0 && (
        <p className="px-space-md py-space-sm font-body-sm text-body-sm text-on-surface-variant">
          Mencari “{debouncedQuery.trim()}”…
        </p>
      )}

      {!isFetching && isError && (
        <p className="px-space-md py-space-sm font-body-sm text-body-sm text-error">
          {error?.message || 'Pencarian gagal. Coba lagi.'}
        </p>
      )}

      {!isFetching && !isError && results.length === 0 && (
        <p className="px-space-md py-space-sm font-body-sm text-body-sm text-on-surface-variant">
          Tidak ada hasil untuk “{data?.query ?? debouncedQuery.trim()}”.
        </p>
      )}

      {groups.map((group) => (
        <div key={group.type}>
          <p className="px-space-md pt-space-sm pb-1 font-caption text-caption uppercase tracking-wider text-outline">
            {TYPE_META[group.type].label}
          </p>
          {group.items.map((item) => {
            const index = flatResults.indexOf(item);
            const isActive = index === activeIndex;
            return (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelect(item)}
                className={`w-full flex items-center gap-space-sm px-space-md py-space-sm text-left transition-colors ${
                  isActive ? 'bg-surface-container-high' : 'hover:bg-surface-container'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[20px] text-primary shrink-0"
                  aria-hidden="true"
                >
                  {TYPE_META[item.type].icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-label-md text-label-md text-on-surface">
                    {item.title}
                  </span>
                  <span className="block truncate font-caption text-caption text-on-surface-variant">
                    {item.subtitle}
                  </span>
                </span>
                <span
                  className="material-symbols-outlined text-[16px] text-outline shrink-0"
                  aria-hidden="true"
                >
                  north_east
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  const panelWrapper = (children: ReactNode) => (
    <div className="absolute left-0 top-full mt-space-xs w-[22rem] max-w-[90vw] rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-2xl z-50 animate-fadeIn">
      {children}
    </div>
  );

  if (isCompact) {
    return (
      <div ref={containerRef} className="relative md:hidden">
        <button
          type="button"
          aria-label={open ? 'Tutup pencarian' : 'Buka pencarian'}
          aria-expanded={open}
          onClick={() => {
            if (open) {
              setOpen(false);
              setQuery('');
              return;
            }
            setOpen(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="material-symbols-outlined text-[24px]">
            {open ? 'close' : 'search'}
          </span>
        </button>

        {open && (
          <div className="fixed left-0 right-0 top-16 z-50 px-3 pt-2">
            <div className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest shadow-2xl">
              <div className="flex items-center gap-space-xs px-space-sm py-2 border-b border-outline-variant/20">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant">
                  search
                </span>
                <input
                  ref={inputRef}
                  aria-label={INPUT_LABEL}
                  autoFocus
                  className="bg-transparent text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant outline-none flex-1 min-w-0"
                  placeholder="Cari kelas, tugas, materi…"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
              {showPanel && panel}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <div
        className={`flex items-center gap-space-xs rounded-lg border px-space-sm py-1.5 w-48 lg:w-64 transition-colors ${
          open
            ? 'border-primary bg-surface-container-high'
            : 'border-outline-variant/30 bg-surface-container-high hover:border-outline-variant'
        }`}
      >
        <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
          search
        </span>
        <input
          ref={inputRef}
          aria-label={INPUT_LABEL}
          aria-expanded={showPanel}
          aria-controls="global-search-results"
          autoComplete="off"
          className="bg-transparent text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant outline-none flex-1 min-w-0"
          placeholder="Cari kelas, tugas…"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {query ? (
          <button
            type="button"
            aria-label="Bersihkan pencarian"
            onClick={handleClear}
            className="inline-flex items-center justify-center rounded text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        ) : (
          <span className="font-caption text-caption text-outline bg-surface-container-highest px-1.5 py-0.5 rounded border border-outline-variant/40 hidden lg:block select-none">
            Ctrl K
          </span>
        )}
      </div>

      {showPanel && (
        <div id="global-search-results">{panelWrapper(panel)}</div>
      )}
    </div>
  );
}