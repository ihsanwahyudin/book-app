import { Search, Filter, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { updateCachedBook, useBookSearch } from '../hooks/useBookSearch';
import type { Book } from '../types/book';
import BookCard from './BookCard';

const BrowseLibrary = () => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigation = useNavigationType();
  const client = useQueryClient();
  const genreFilters = useRef<HTMLDivElement>(null);
  const search = params.get('q') || '';
  const genre = params.get('genre') || 'all';
  const { books, loading, error, retry } = useBookSearch(search, genre === 'all' ? '' : genre);
  const [saveError, setSaveError] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);
  const genres = useQuery({
    queryKey: ['books', 'genres'],
    queryFn: async () => (await api.get<string[]>('/api/books/genres')).data,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: navigation === 'POP' ? false : true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || (key === 'genre' && value === 'all')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const addBook = async (id: number) => {
    if (savingId !== null) return;
    setSavingId(id);
    setSaveError('');
    try {
      const { data } = await api.put<Book>(`/api/books/${id}`, { status: 'want-to-read', in_library: true });
      updateCachedBook(client, data);
    } catch {
      setSaveError('Could not add this book. Please try again later.');
    } finally {
      setSavingId(null);
    }
  };

  return <div className="space-y-4">
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-bold text-gray-800">Browse Library</h2>
      <button type="button" aria-label="Genre filters" className="p-2 text-gray-600 hover:text-gray-800 transition-colors"
        onClick={() => genreFilters.current?.querySelector('button')?.focus()}>
        <Filter size={20} />
      </button>
    </div>
    <div className="relative">
      <Search className="absolute left-3 top-3 text-gray-400" size={20} />
      <input type="search" aria-label="Search books or authors" placeholder="Search books or authors..."
        value={search} onChange={event => updateFilter('q', event.target.value)}
        className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </div>
    <div ref={genreFilters} aria-label="Filter by genre" className="flex space-x-2 overflow-x-auto pb-2">
      {['all', ...(genres.data ?? [])].map(item => <button key={item} aria-pressed={genre === item}
        onClick={() => updateFilter('genre', item)}
        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${genre === item ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
        {item === 'all' ? 'All Genres' : item}
      </button>)}
    </div>
    {genres.isError && <p role="alert">Could not load genres. <button onClick={() => { void genres.refetch(); }}>Retry</button></p>}
    {saveError && <p role="alert">{saveError}</p>}
    {loading ? <div role="status" aria-label="Loading books" className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
    </div> : error ? <p role="alert">Could not load books. Please try again later. <button onClick={retry}>Retry</button></p> : <>
      <p className="text-sm text-gray-600" aria-live="polite">{books.length} book{books.length !== 1 ? 's' : ''} found</p>
      <div className="space-y-3">
        {books.map(book => <div key={book.id} className="relative">
          <Link to={`/books/${book.id}`} state={{ returnTo: location.pathname + location.search }}>
            <BookCard book={book} variant="discover" />
          </Link>
          {book.status === 'want-to-read' && !book.in_library ? <button
            aria-label={`Add ${book.title} to library`} disabled={savingId !== null} onClick={() => { void addBook(book.id); }}
            className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full hover:bg-green-600 shadow-lg">
            <Plus size={16} />
          </button> : <div className="absolute top-4 right-4 bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
            {book.in_library ? 'In library' : book.status}
          </div>}
        </div>)}
      </div>
      {books.length === 0 && <p className="text-center py-8 text-gray-500">No results found.</p>}
    </>}
  </div>;
};

export default BrowseLibrary;
