import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { readingList, addBook, removeBook } = useReadingList();
  const isSaved = book && readingList.some((savedBook) => savedBook.id === book.id);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL.replace(/\/$/, '')}/books/${encodeURIComponent(id)}`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
          throw new Error('This book could not be found.');
        }
        if (!response.ok) {
          throw new Error(`Could not load this book (${response.status})`);
        }
        setBook(await response.json());
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Something went wrong while loading this book.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/" />

      {loading ? (
        <div className="state-panel detail-state" role="status">
          <span className="loading-mark" aria-hidden="true" />
          <p>Opening the book...</p>
        </div>
      ) : error ? (
        <div className="state-panel detail-state state-error" role="alert">
          <span className="state-symbol" aria-hidden="true">!</span>
          <h2>We couldn’t open this book.</h2>
          <p>{error}</p>
          <Link className="text-link" to="/">Return to the catalog</Link>
        </div>
      ) : book && (
        <section className="book-detail">
          <div className="detail-cover-wrap">
            <div className="detail-cover">
              <span className="cover-rule" />
              <span className="detail-cover-title">{book.title}</span>
              <span className="detail-cover-author">{book.author}</span>
            </div>
            <p className="detail-cover-caption">A story for the shelves</p>
          </div>
          <div className="detail-copy">
            <p className="eyebrow">{book.genre?.name || 'LIBRARY COLLECTION'}</p>
            <h1>{book.title}</h1>
            <p className="detail-byline">by <span>{book.author}</span></p>
            <button
              className="secondary-button save-book-button"
              type="button"
              onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
            >
              {isSaved ? 'Remove from reading list' : '＋ Add to reading list'}
            </button>
            <div className="detail-divider" />
            <p className="detail-description">
              {book.description || 'A story waiting to be discovered. Visit your library to learn more about this title.'}
            </p>
            <dl className="book-facts">
              {book.publishedYear && (
                <div><dt>Published</dt><dd>{book.publishedYear}</dd></div>
              )}
              {book.isbn && (
                <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
              )}
              <div><dt>Genre</dt><dd>{book.genre?.name || 'Not listed'}</dd></div>
              <div>
                <dt>Availability</dt>
                <dd>{book.copiesAvailable > 0
                  ? `${book.copiesAvailable} ${book.copiesAvailable === 1 ? 'copy' : 'copies'} available`
                  : 'Currently unavailable'}</dd>
              </div>
            </dl>
            {book.reviews?.length > 0 && (
              <section className="reviews" aria-labelledby="reviews-title">
                <h2 id="reviews-title">Reader notes</h2>
                {book.reviews.map((review) => (
                  <article className="review" key={review.id}>
                    <p className="review-rating" aria-label={`${review.rating} out of 5 stars`}>
                      {'★'.repeat(Math.max(0, Math.min(5, review.rating)))}
                    </p>
                    {review.comment && <p>{review.comment}</p>}
                    <small>{review.user?.name || 'Library reader'}</small>
                  </article>
                ))}
              </section>
            )}
          </div>
        </section>
      )}
      <footer className="site-footer">
        <span>Stacks Library</span>
        <span>Stories make a place feel like home.</span>
      </footer>
    </main>
  );
}
