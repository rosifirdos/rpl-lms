/**
 * tests/integration/globalSearch.test.tsx
 *
 * Komponen pencarian global di header (tampil pada seluruh dasbor):
 * - kata kunci memicu GET /api/search setelah debounce;
 * - hasil dikelompokkan per jenis dan dapat dipilih (navigasi);
 * - Ctrl+K memfokuskan input;
 * - state kosong ditampilkan saat tidak ada hasil.
 *
 * MSW HANYA untuk test; kode produksi memakai endpoint backend nyata.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { AppProviders, queryClient } from '@/providers/AppProviders';
import AppShell from '@/components/AppShell';
import { useAuthStore } from '@/stores/authStore';
import type { SearchResult } from '@/types/search';
import { server } from '../mocks/server';

const API = '/api';
const INPUT_LABEL = 'Cari kelas, materi, tugas, kuis, atau ujian';

const SEARCH_RESULTS: SearchResult[] = [
  {
    type: 'class',
    id: 'cls-1',
    title: 'TIF101 • TI-A',
    subtitle: 'Ganjil 2026/2027 • Dr. Bayu Pratama, M.Kom.',
    link: '/classes/cls-1',
  },
  {
    type: 'assignment',
    id: 'asg-1',
    title: 'Analisis Kebutuhan',
    subtitle: 'TIF101 • TI-A • Tenggat 7 Des 2026',
    link: '/classes/cls-1/assignments/asg-1',
  },
  {
    type: 'quiz',
    id: 'quiz-1',
    title: 'Kuis Pemodelan',
    subtitle: 'TIF101 • TI-A • Kuis',
    link: '/classes/cls-1/quizzes/quiz-1',
  },
];

function seedSession() {
  window.sessionStorage.setItem('elearning.refresh_token', 'mock-refresh-token');
  useAuthStore.setState({
    user: {
      id: 'u-1',
      username: 'dimas.arya',
      email: 'dimas.arya@kampus.ac.id',
      role: 'mahasiswa',
      name: 'Dimas Arya Pratama',
    },
    accessToken: 'token',
    token: 'token',
    status: 'authenticated',
    isAuthenticated: true,
  });
}

function renderShell() {
  seedSession();
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={['/dashboard']}>
        <AppShell>
          <Routes>
            <Route path="/dashboard" element={<div>KONTEN-DASBOR</div>} />
            <Route path="/classes/:classId" element={<div>PROBE-KELAS</div>} />
            <Route
              path="/classes/:classId/assignments/:assignmentId"
              element={<div>PROBE-TUGAS</div>}
            />
            <Route
              path="/classes/:classId/quizzes/:quizId"
              element={<div>PROBE-KUIS</div>}
            />
          </Routes>
        </AppShell>
      </MemoryRouter>
    </AppProviders>
  );
}

function mockSearch(results: SearchResult[]) {
  const queries: string[] = [];
  server.use(
    http.get(`${API}/search`, ({ request }) => {
      const q = (new URL(request.url).searchParams.get('q') ?? '').trim();
      queries.push(q);
      const lowered = q.toLowerCase();
      const filtered = results.filter(
        (result) =>
          result.title.toLowerCase().includes(lowered) ||
          result.subtitle.toLowerCase().includes(lowered)
      );
      return HttpResponse.json({
        success: true,
        message: 'Hasil pencarian berhasil diambil',
        data: { query: q, total: filtered.length, results: filtered },
      });
    })
  );
  return queries;
}

beforeEach(() => {
  window.sessionStorage.clear();
  queryClient.clear();
});

describe('GlobalSearch (header)', () => {
  it('mengirim kata kunci setelah debounce, menampilkan kelompok, lalu bernavigasi', async () => {
    const queries = mockSearch(SEARCH_RESULTS);
    const user = userEvent.setup();
    renderShell();

    await screen.findByText('KONTEN-DASBOR');
    const input = screen.getByLabelText(INPUT_LABEL);
    await user.type(input, 'analisis');

    await waitFor(() => expect(queries[queries.length - 1]).toBe('analisis'));
    expect(await screen.findByText('Tugas')).toBeInTheDocument();
    expect(screen.getByText('Analisis Kebutuhan')).toBeInTheDocument();

    await user.click(screen.getByText('Analisis Kebutuhan'));
    expect(await screen.findByText('PROBE-TUGAS')).toBeInTheDocument();
  });

  it('Ctrl+K memfokuskan input pencarian', async () => {
    renderShell();

    await screen.findByText('KONTEN-DASBOR');
    const input = screen.getByLabelText(INPUT_LABEL);
    expect(input).not.toHaveFocus();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

    await waitFor(() => expect(input).toHaveFocus());
  });

  it('menampilkan pesan kosong saat tidak ada hasil', async () => {
    mockSearch([]);
    const user = userEvent.setup();
    renderShell();

    await screen.findByText('KONTEN-DASBOR');
    await user.type(screen.getByLabelText(INPUT_LABEL), 'zzzz');

    expect(await screen.findByText(/Tidak ada hasil untuk/)).toBeInTheDocument();
  });
});