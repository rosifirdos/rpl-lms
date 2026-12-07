/**
 * hooks/queries/useGlobalSearch.ts
 *
 * Query TanStack untuk pencarian global. Request ditahan sampai kata kunci
 * minimal 2 karakter (sama dengan validasi backend) agar tidak ada panggilan
 * API yang sia-sia saat input masih kosong.
 */

import { useQuery } from '@tanstack/react-query';
import { searchGlobal } from '../../services/endpoints/search';
import type { SearchResponseData } from '../../types/search';

export const GLOBAL_SEARCH_QUERY_KEY = 'global-search';

export function useGlobalSearch(query: string) {
  const normalized = query.trim();

  return useQuery<SearchResponseData, Error>({
    queryKey: [GLOBAL_SEARCH_QUERY_KEY, normalized],
    queryFn: ({ signal }) => searchGlobal(normalized, signal),
    enabled: normalized.length >= 2,
    staleTime: 30_000,
    retry: 0,
  });
}