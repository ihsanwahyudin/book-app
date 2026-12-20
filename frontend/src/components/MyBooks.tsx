import { Link, useLocation } from 'react-router-dom';
import { useBookSearch } from '../hooks/useBookSearch';
import BookCard from './BookCard';

const MyBooks = () => {
  const { books, loading, error, retry } = useBookSearch();
  const location = useLocation();
  const library = books.filter(book => book.in_library ?? book.status !== 'want-to-read');
  if (loading) return <p role="status">Loading books…</p>;
  if (error) return <p role="alert">Could not load your library. <button onClick={retry}>Retry</button></p>;
  if (!library.length) return <p>No books in your library yet.</p>;
  return <div className="grid grid-cols-2 gap-4">
    {library.map(book => <Link key={book.id} to={`/books/${book.id}`} state={{ returnTo: location.pathname + location.search }}>
      <BookCard book={book} variant="library" />
    </Link>)}
  </div>;
};

export default MyBooks;
