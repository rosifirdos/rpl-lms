/**
 * tests/unit/useUnsavedChanges.test.tsx
 *
 * Unit test hook `useUnsavedChanges`:
 * - `beforeunload` dicegah saat `when` aktif, tidak saat nonaktif.
 * - Intersepsi klik tautan internal → `blockedPath` → confirm/cancel.
 * - `requestNavigation` menghormati guard (navigasi langsung saat bersih).
 */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';

function Harness({ when }: { when: boolean }) {
  const guard = useUnsavedChanges({ when });
  return (
    <div>
      <span data-testid="blocked">{guard.blockedPath ?? ''}</span>
      {/* onClick preventDefault hanya untuk menekan "Not implemented: navigation"
          di jsdom pada kasus modifier; listener hook (capture document) tetap
          berjalan lebih dulu sehingga keputusan guard tidak terpengaruh. */}
      <a href="/target" onClick={(event) => event.preventDefault()}>
        Tautan Target
      </a>
      <button type="button" onClick={() => guard.requestNavigation('/requested')}>
        Minta Navigasi
      </button>
      <button type="button" onClick={guard.confirmNavigation}>
        Konfirmasi
      </button>
      <button type="button" onClick={guard.cancelNavigation}>
        Batal
      </button>
    </div>
  );
}

function renderHarness(when: boolean) {
  return render(
    <MemoryRouter initialEntries={['/start']}>
      <Routes>
        <Route path="/start" element={<Harness when={when} />} />
        <Route path="/target" element={<div>Halaman Target</div>} />
        <Route path="/requested" element={<div>Halaman Diminta</div>} />
      </Routes>
    </MemoryRouter>
  );
}

function fireBeforeUnload(): Event {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

describe('useUnsavedChanges — beforeunload', () => {
  it('mencegah unload saat ada perubahan belum disimpan', () => {
    renderHarness(true);
    expect(fireBeforeUnload().defaultPrevented).toBe(true);
  });

  it('tidak mencegah unload saat tidak ada perubahan', () => {
    renderHarness(false);
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });

  it('melepas listener saat `when` berubah menjadi false', () => {
    const { rerender } = renderHarness(true);
    expect(fireBeforeUnload().defaultPrevented).toBe(true);

    rerender(
      <MemoryRouter initialEntries={['/start']}>
        <Routes>
          <Route path="/start" element={<Harness when={false} />} />
        </Routes>
      </MemoryRouter>
    );
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });
});

describe('useUnsavedChanges — tautan internal', () => {
  it('menahan navigasi dan menandai blockedPath saat kotor', async () => {
    const user = userEvent.setup();
    renderHarness(true);

    await user.click(screen.getByText('Tautan Target'));

    expect(screen.getByTestId('blocked')).toHaveTextContent('/target');
    expect(screen.getByText('Tautan Target')).toBeInTheDocument();
    expect(screen.queryByText('Halaman Target')).not.toBeInTheDocument();
  });

  it('konfirmasi melanjutkan ke halaman tujuan', async () => {
    const user = userEvent.setup();
    renderHarness(true);

    await user.click(screen.getByText('Tautan Target'));
    await user.click(screen.getByRole('button', { name: 'Konfirmasi' }));

    expect(await screen.findByText('Halaman Target')).toBeInTheDocument();
  });

  it('batal tetap di halaman semula', async () => {
    const user = userEvent.setup();
    renderHarness(true);

    await user.click(screen.getByText('Tautan Target'));
    await user.click(screen.getByRole('button', { name: 'Batal' }));

    expect(screen.getByTestId('blocked')).toHaveTextContent('');
    expect(screen.getByText('Tautan Target')).toBeInTheDocument();
    expect(screen.queryByText('Halaman Target')).not.toBeInTheDocument();
  });

  it('klik bermodifier tidak diintersepsi', () => {
    renderHarness(true);
    fireEvent.click(screen.getByText('Tautan Target'), { altKey: true });
    expect(screen.getByTestId('blocked')).toHaveTextContent('');
  });
});

describe('useUnsavedChanges — requestNavigation', () => {
  it('menahan navigasi programatik saat kotor lalu konfirmasi', async () => {
    const user = userEvent.setup();
    renderHarness(true);

    await user.click(screen.getByRole('button', { name: 'Minta Navigasi' }));
    expect(screen.getByTestId('blocked')).toHaveTextContent('/requested');

    await user.click(screen.getByRole('button', { name: 'Konfirmasi' }));
    expect(await screen.findByText('Halaman Diminta')).toBeInTheDocument();
  });

  it('langsung navigasi saat bersih', async () => {
    const user = userEvent.setup();
    renderHarness(false);

    await user.click(screen.getByRole('button', { name: 'Minta Navigasi' }));

    expect(await screen.findByText('Halaman Diminta')).toBeInTheDocument();
  });
});
