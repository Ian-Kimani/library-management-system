import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: '100' });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(
          `${API_URL.replace(/\/$/, '')}/books?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Could not load books (${response.status})`);
        }
        const result = await response.json();
        const list = Array.isArray(result) ? result : result.data;
        if (!Array.isArray(list)) {
          throw new Error('The books response did not contain a list.');
        }
        setBooks(list);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Something went wrong while loading books.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    return (
      <div className="state-panel" role="status">
        <span className="loading-mark" aria-hidden="true" />
        <p>Finding books for you...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel state-error" role="alert">
        <span className="state-symbol" aria-hidden="true">!</span>
        <h3>We couldn’t reach the shelves.</h3>
        <p>{error}. Check that the library service is running and try again.</p>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="state-panel">
        <span className="state-symbol" aria-hidden="true">⌕</span>
        <h3>No books found</h3>
        <p>Try another title, author, or genre to explore more of the collection.</p>
      </div>
    );
  }

  return (
    <>
      <p className="results-count">{books.length} {books.length === 1 ? 'book' : 'books'} in the collection</p>
      <div className="book-grid">
        {books.map((book) => <BookCard key={book.id} book={book} />)}
      </div>
    </>
  );
}
