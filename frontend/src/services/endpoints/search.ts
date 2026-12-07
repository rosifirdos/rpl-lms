/**
 * services/endpoints/search.ts
 *
 * Pemanggil `GET /api/search` (pencarian global lintas data). Backend sudah
 * membatasi hasil sesuai peran, sehingga klien cukup mengirim kata kunci.
 */

import { http } from '../http';
import type { ApiEnvelope } from '../../types/api';
import type { SearchResponseData } from '../../types/search';

export async function searchGlobal(
  query: string,
  signal?: AbortSignal
): Promise<SearchResponseData> {
  const res = await http.get<ApiEnvelope<SearchResponseData>>('/search', {
    params: { q: query },
    signal,
  });

  return res.data.data ?? { query, total: 0, results: [] };
}