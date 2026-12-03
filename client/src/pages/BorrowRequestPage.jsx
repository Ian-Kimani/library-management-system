import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const STORAGE_KEY = 'borrowRequests';

export default function BorrowRequestPage() {
  const { readingList, clearList } = useReadingList();
  const [message, setMessage] = useState('');

  function submit(event) {
    event.preventDefault();
    if (readingList.length === 0) {
      setMessage('Add a book to your reading list before submitting a request.');
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const requests = Array.isArray(saved) ? saved : [];
      requests.push({
        id: `${Date.now()}`,
        requestedAt: new Date().toISOString(),
        books: readingList,
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
      clearList();
      setMessage('Your request has been saved on this device.');
    } catch {
      setMessage('We could not save your request. Please try again.');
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
            {message && <p className="form-success" role="status">{message}</p>}
            <button className="primary-button" type="submit">Submit borrow request</button>
          </form>
        ) : (
          <div className="state-panel request-empty">
            <h2>{message ? 'Request saved.' : 'Your reading list is empty.'}</h2>
            <p>{message || 'Add books to your list before requesting them.'}</p>
            <Link className="text-link" to="/">Browse the catalog</Link>
          </div>
        )}
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
