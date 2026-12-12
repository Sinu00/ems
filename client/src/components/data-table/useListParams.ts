// State for a server-side list: page, page size, search, sort.
// Changing search, sort or page size goes back to page 1.
import { useCallback, useState } from 'react';
import type { ListParams } from '@/lib/types';

export function useListParams(defaultSortBy: string, defaultOrder: 'asc' | 'desc' = 'asc') {
  const [params, setParams] = useState<ListParams>({
    page: 1,
    limit: 10,
    search: '',
    sortBy: defaultSortBy,
    order: defaultOrder,
  });

  // useCallback keeps the same function between renders, so the table's search effect doesn't re-run needlessly.
  const updateParams = useCallback((changes: Partial<ListParams>) => {
    setParams((current) => {
      const resetPage = 'search' in changes || 'sortBy' in changes || 'order' in changes || 'limit' in changes;
      return { ...current, ...(resetPage ? { page: 1 } : {}), ...changes };
    });
  }, []);

  return { params, updateParams };
}
