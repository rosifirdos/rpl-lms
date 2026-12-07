/**
 * types/search.ts
 *
 * Kontrak pencarian global (`GET /api/search`). Hasil selalu ringkas agar
 * aman dirender sebagai dropdown di header — detail lengkap diambil halaman
 * tujuan masing-masing.
 */

export type SearchResultType =
  | 'class'
  | 'material'
  | 'assignment'
  | 'quiz'
  | 'exam'
  | 'user'
  | 'course';

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
  /** Path internal tujuan (mis. `/classes/:id/assignments/:id`). */
  link: string;
}

export interface SearchResponseData {
  query: string;
  total: number;
  results: SearchResult[];
}