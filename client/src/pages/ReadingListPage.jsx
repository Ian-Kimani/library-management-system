import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard.jsx';
import Navbar from '../components/Navbar.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, clearList } = useReadingList();

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/" />
      <section className="saved-page">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">YOUR SHELF</p>
            <h1>Reading list</h1>
          </div>
          {readingList.length > 0 && (
            <button className="text-button" type="button" onClick={clearList}>Clear list</button>
          )}
        </div>
        {readingList.length ? (
          <>
            <div className="book-grid">
              {readingList.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
            <Link className="primary-button borrow-link" to="/borrow">Request books</Link>
          </>
        ) : (
          <div className="state-panel">
            <span className="state-symbol" aria-hidden="true">♡</span>
            <h2>Your reading list is waiting.</h2>
            <p>Save books from the catalog to keep them close.</p>
            <Link className="text-link" to="/">Explore the catalog</Link>
          </div>
        )}
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
