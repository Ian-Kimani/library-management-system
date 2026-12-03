import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BorrowRequestPage() {
  const { readingList, clearList } = useReadingList();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isError, setIsError] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (readingList.length === 0) {
      setIsError(true);
      setMessage('Add a book to your reading list before submitting a request.');
      return;
    }

    setIsSubmitting(true);
    setIsError(false);
    setMessage('');
    try {
      const response = await fetch(`${API_URL.replace(/\/$/, '')}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({ bookIds: readingList.map((book) => book.id) }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const errorMessage = Array.isArray(result.message)
          ? result.message.join(' ')
          : result.message;
        throw new Error(errorMessage || `Request failed (${response.status}).`);
      }
      await response.json();
      clearList();
      setIsError(false);
      setMessage('Your borrow request has been submitted.');
    } catch (error) {
      setIsError(true);
      setMessage(error.message || 'We could not submit your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/reading-list" />
      <section className="form-page">
        <p className="eyebrow">BOOK REQUEST</p>
        <h1>Bring these stories home.</h1>
        <p className="auth-intro">Review your saved books and send a borrowing request.</p>
        {readingList.length ? (
          <form className="request-form" onSubmit={submit}>
            <ul className="request-book-list">
              {readingList.map((book) => (
                <li key={book.id}><span>{book.title}</span><small>{book.author}</small></li>
              ))}
            </ul>
            {message && <p className={isError ? 'form-error' : 'form-success'} role={isError ? 'alert' : 'status'}>{message}</p>}
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit borrow request'}
            </button>
          </form>
        ) : (
          <div className="state-panel request-empty">
            <h2>{message ? 'Request submitted.' : 'Your reading list is empty.'}</h2>
            <p>{message || 'Add books to your list before requesting them.'}</p>
            <Link className="text-link" to="/">Browse the catalog</Link>
          </div>
        )}
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
