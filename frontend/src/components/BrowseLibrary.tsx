import { Search, Filter, Plus, Star } from 'lucide-react';
import { useState } from 'react';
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
  const searchTerm = params.get('q') || '';
  const selectedGenre = params.get('genre') || 'all';
  const { books: filteredBooks, loading, error, retry } = useBookSearch(
    searchTerm, selectedGenre === 'all' ? '' : selectedGenre
  );
  const [saveError, setSaveError] = useState('');
  const genresQuery = useQuery({
    queryKey: ['books', 'genres'],
    queryFn: async () => (await api.get<string[]>('/api/books/genres')).data,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: navigation === 'POP' ? false : true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
  const genres = ['all', ...(genresQuery.data ?? [])];

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || (key === 'genre' && value === 'all')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  // Handle adding a book to library
  const handleAddBook = async (bookId: number) => {
    setSaveError('');
    try {
      const { data } = await api.put<Book>(`/api/books/${bookId}`, {
        in_library: true
      });
      // Update cached results
      updateCachedBook(client, data);
    } catch (err) {
      setSaveError('Could not add this book. Please try again later.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Browse Library</h2>
        <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
          <Filter size={20} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search books or authors..."
          value={searchTerm}
          onChange={(e) => updateFilter('q', e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Genre Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {genres.map((genre) => (
          <button
            key={genre}
            onClick={() => updateFilter('genre', genre)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              selectedGenre === genre
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {genre === 'all' ? 'All Genres' : genre}
          </button>
        ))}
      </div>
      {genresQuery.isError && <p role="alert">Could not load genres. <button onClick={() => { void genresQuery.refetch(); }}>Retry</button></p>}
      {saveError && <p role="alert" className="text-red-600">{saveError}</p>}

      {loading ? (
        <div role="status" className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="text-center py-8" role="alert">
          <p className="text-red-500">Could not load books. Please try again later.</p>
          <button onClick={retry}>Retry</button>
        </div>
      ) : <>
        {/* Results Count */}
        <p className="text-sm text-gray-600">
          {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} found
        </p>

        {/* Books Grid */}
        <div className="space-y-3">
          {filteredBooks.map((book) => (
            <div key={book.id} className="relative grid grid-cols-[minmax(0,1fr)_auto] bg-white rounded-xl shadow-sm border border-gray-100">
              <Link className="min-w-0" to={`/books/${book.id}`} state={{ returnTo: location.pathname + location.search }}>
                <BookCard book={book} variant="discover" embedded />
              </Link>
              <div className="self-start mt-4 mr-4">
              {!book.in_library ? (
                <button
                  aria-label={`Add ${book.title} to library`}
                  className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition-colors shadow-lg"
                  onClick={() => { void handleAddBook(book.id); }}
                >
                  <Plus size={16} />
                </button>
              ) : (
                <div className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                  {book.in_library ? 'In library' : book.status}
                </div>
              )}
              </div>
              <div className="absolute bottom-4 right-4 flex items-center text-sm text-gray-500 pointer-events-none">
                <Star size={14} className="text-yellow-400 mr-1" />
                {book.rating}
              </div>
            </div>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No results found.</p>
          </div>
        )}
      </>}
    </div>
  );
};

export default BrowseLibrary;
