import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Book, Search, User, Plus, Library } from 'lucide-react';
import BookCard from '../components/BookCard';
import ProgressCard from '../components/ProgressCard';
import BottomNav from '../components/BottomNav';
import HeaderNav from '../components/HeaderNav';
import BrowseLibrary from '../components/BrowseLibrary';
import MyBooks from '../components/MyBooks';
import { useBookSearch } from '../hooks/useBookSearch';
import { readingStats } from '../data/dummyData';

const Index = () => {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const activeTab = params.get('tab') || 'home';
  const libraryView = params.get('view') || 'my-books';
  const discoverSearch = params.get('discoverQ') || '';
  const discover = useBookSearch(discoverSearch, '', activeTab === 'discover');
  const catalog = useBookSearch('', '', activeTab === 'home' || activeTab === 'reading');
  const currentlyReading = catalog.books.filter(book => book.status === 'reading')
    .sort((a, b) => (b.last_read || '').localeCompare(a.last_read || ''));
  const readingContent = (limit?: number) => catalog.loading ? <p role="status">Loading books…</p> :
    catalog.error ? <p role="alert">Could not load books. Please try again later. <button onClick={catalog.retry}>Retry</button></p> :
    currentlyReading.length === 0 ? <p>No books currently reading.</p> :
      currentlyReading.slice(0, limit).map(book => <ProgressCard key={book.id} book={book} />);
  const updateParams = (key: string, value: string, replace = false) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace });
  };
  const setActiveTab = (tab: string) => updateParams('tab', tab);
  const setLibraryView = (view: string) => updateParams('view', view);
  const returnTo = location.pathname + location.search;

  const renderContent = () => {
    switch (activeTab) {
      case 'library':
        return (
          <div className="space-y-4">
            {/* Library Navigation */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setLibraryView('my-books')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  libraryView === 'my-books'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Book size={16} />
                <span>My Books</span>
              </button>
              <button
                onClick={() => setLibraryView('browse')}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  libraryView === 'browse'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Library size={16} />
                <span>Browse</span>
              </button>
            </div>

            {/* Content based on selected view */}
            {libraryView === 'my-books' ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-gray-800">My Library</h2>
                  <button 
                    onClick={() => setLibraryView('browse')}
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <MyBooks />
              </div>
            ) : (
              <BrowseLibrary />
            )}
          </div>
        );
      case 'discover':
        return (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="search"
                aria-label="Search books or authors"
                placeholder="Search books or authors..."
                autoFocus={Boolean((location.state as { focusSearch?: boolean } | null)?.focusSearch)}
                value={discoverSearch}
                onChange={event => updateParams('discoverQ', event.target.value, true)}
                className="w-full pl-10 pr-4 py-3 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <h2 className="text-xl font-bold text-gray-800">{discoverSearch.trim() ? 'Search Results' : 'Trending Now'}</h2>
            <div className="space-y-3">
              {discover.loading ? <div role="status" aria-label="Loading books" className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
              </div> : discover.error ? <p role="alert">Could not load books. Please try again later. <button onClick={discover.retry}>Retry</button></p> : <>
                {(discoverSearch.trim() ? discover.books : discover.books.slice(3, 8)).map(book => (
                  <Link key={book.id} to={`/books/${book.id}`} state={{ returnTo }} className="block rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500">
                    <BookCard book={book} variant="discover" />
                  </Link>
                ))}
                {discover.books.length === 0 && <p>No results found.</p>}
              </>}
            </div>
          </div>
        );
      case 'reading':
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800">Currently Reading</h2>
            <div className="space-y-4">
              {readingContent()}
            </div>
          </div>
        );
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <User className="text-white" size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-800">Book Lover</h2>
              <p className="text-gray-600">Reading enthusiast since 2020</p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <div className="text-2xl font-bold text-blue-600">{readingStats.totalBooks}</div>
                <div className="text-sm text-gray-600">Books Read</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <div className="text-2xl font-bold text-green-600">{readingStats.currentStreak}</div>
                <div className="text-sm text-gray-600">Day Streak</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-xl">
                <div className="text-2xl font-bold text-purple-600">{readingStats.avgRating}</div>
                <div className="text-sm text-gray-600">Avg Rating</div>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
              <h2 className="text-xl font-bold mb-2">Welcome back!</h2>
              <p className="opacity-90">You've read {readingStats.pagesThisWeek} pages this week</p>
              <div className="mt-4 bg-white/20 rounded-full h-2">
                <div className="bg-white rounded-full h-2 w-3/4"></div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Continue Reading</h3>
              <div className="space-y-3">
                {readingContent(2)}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommended for You</h3>
              {catalog.loading ? <p role="status">Loading books…</p> : catalog.error ?
                <p role="alert">Could not load books. Please try again later. <button onClick={catalog.retry}>Retry</button></p> :
                catalog.books.length === 0 ? <p>No books found.</p> : <div className="grid grid-cols-2 gap-3">
                {catalog.books.slice(0, 4).map(book => (
                    <Link key={book.id} to={`/books/${book.id}`} state={{ returnTo }} className="rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500">
                      <BookCard book={book} variant="compact" />
                    </Link>
                  ))}
              </div>}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      <HeaderNav activeTab={activeTab} />
      
      <main className="px-4 py-6 pb-20">
        {renderContent()}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default Index;
