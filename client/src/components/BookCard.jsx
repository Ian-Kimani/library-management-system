import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const coverStyles = [
  'cover-sage',
  'cover-terracotta',
  'cover-lavender',
  'cover-ochre',
  'cover-blue',
];

export default function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();
  const isSaved = readingList.some((savedBook) => savedBook.id === book.id);
  const coverStyle = coverStyles[
    Array.from(book.id || book.title).reduce((sum, character) => sum + character.charCodeAt(0), 0)
      % coverStyles.length
  ];

  return (
    <article className="book-card">
      <Link className="book-card-link" to={`/books/${book.id}`} aria-label={`View ${book.title} by ${book.author}`}>
        <div className={`book-cover ${coverStyle}`}>
          <span className="cover-rule" />
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
          <span className="cover-spine" />
        </div>
        <div className="book-card-info">
          <div className="book-card-meta">
            <span className="book-genre">{book.genre?.name || 'Uncategorized'}</span>
            {book.publishedYear && <span>{book.publishedYear}</span>}
          </div>
          <h3>{book.title}</h3>
          <p>by {book.author}</p>
          <span className={`availability ${book.copiesAvailable > 0 ? 'is-available' : 'is-unavailable'}`}>
            <span aria-hidden="true" />
            {book.copiesAvailable > 0 ? 'Available to borrow' : 'Currently unavailable'}
          </span>
        </div>
      </Link>
      <button
        className={`save-book-button card-save-button${isSaved ? ' is-saved' : ''}`}
        type="button"
        aria-label={isSaved ? `Remove ${book.title} from reading list` : `Add ${book.title} to reading list`}
        onClick={() => isSaved ? removeBook(book.id) : addBook(book)}
      >
        {isSaved ? '✓ Saved' : '＋ Save'}
      </button>
    </article>
  );
}
