import { useEffect, useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import { useQuery, type QueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Book } from '../types/book';

const searchKey = ['books', 'search'] as const;

export function useBookSearch(query = '', genre = '', enabled = true) {
  const navigation = useNavigationType();
  const search = query.trim();
  const [filters, setFilters] = useState({ search, genre });

  useEffect(() => {
    if (search === filters.search && genre === filters.genre) return;
    const timer = window.setTimeout(() => setFilters({ search, genre }), 350);
    return () => window.clearTimeout(timer);
  }, [search, genre, filters]);

  const settled = search === filters.search && genre === filters.genre;

  const result = useQuery({
    queryKey: [...searchKey, filters.search, filters.genre],
    queryFn: async () => {
      const { data } = await api.get<Book[]>('/api/books', {
        params: { q: filters.search || undefined, genre: filters.genre || undefined },
      });
      return data;
    },
    enabled: enabled && settled,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: navigation === 'POP' ? false : true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  return {
    books: result.data ?? [],
    loading: enabled && (!settled || result.isPending),
    error: result.isError,
    retry: () => { void result.refetch(); },
  };
}

export function updateCachedBook(client: QueryClient, book: Book) {
  client.setQueriesData<Book[]>({ queryKey: searchKey }, previous =>
    previous?.map(item => item.id === book.id ? book : item)
  );
}
