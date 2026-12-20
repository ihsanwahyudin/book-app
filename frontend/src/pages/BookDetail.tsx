import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import api from '../services/api';
import { updateCachedBook } from '../hooks/useBookSearch';
import type { Book } from '../types/book';

const BookDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const detail = useQuery({
    queryKey: ['books', 'detail', id],
    queryFn: async () => (await api.get<Book>(`/api/books/${id}`)).data,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const book = detail.data;
  const status = (detail.error as { response?: { status?: number } } | null)?.response?.status;
  const inLibrary = book && (book.in_library ?? book.status !== 'want-to-read');

  const addToLibrary = async () => {
    if (!book || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const { data } = await api.put<Book>(`/api/books/${book.id}`, { status: 'want-to-read', in_library: true });
      client.setQueryData(['books', 'detail', id], data);
      updateCachedBook(client, data);
    } catch {
      setSaveError('Could not add this book. Please try again later.');
    } finally {
      setSaving(false);
    }
  };

  return <main className="min-h-screen bg-gray-50 max-w-md mx-auto px-4 py-6 space-y-4">
    {(location.state as { returnTo?: string } | null)?.returnTo
      ? <button className="text-blue-600" onClick={() => navigate(-1)}>← Back</button>
      : <Link className="text-blue-600" to="/?tab=library&view=browse">← Back to library</Link>}
    {detail.isPending ? <p role="status">Loading book…</p> : detail.isError ?
      <p role="alert">{status === 404 ? 'Book not found.' : <>Could not load this book. Please try again later. <button onClick={() => { void detail.refetch(); }}>Retry</button></>}</p> :
      book && <article className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
        {book.cover ? <img src={book.cover} alt={`Cover of ${book.title}`} className="mx-auto h-56 w-36 object-cover rounded-lg" /> :
          <div className="mx-auto h-56 w-36 bg-purple-100 rounded-lg flex items-center justify-center"><BookOpen /></div>}
        <div><h1 className="text-xl font-bold">{book.title}</h1><p className="text-gray-600">{book.author}</p></div>
        <p>Genre: {book.genre}</p><p>Pages: {book.pages}</p><p>Rating: {book.rating} ★</p>
        <button onClick={() => { void addToLibrary(); }} disabled={saving || !!inLibrary}
          className="w-full rounded-xl bg-blue-500 text-white py-3 disabled:bg-gray-400">
          {inLibrary ? 'In your library' : saving ? 'Adding…' : 'Add to library'}
        </button>
        {saveError && <p role="alert" className="text-red-600">{saveError}</p>}
      </article>}
  </main>;
};

export default BookDetail;
