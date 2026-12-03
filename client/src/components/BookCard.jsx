import { Link } from 'react-router-dom';

const coverStyles = [
  'cover-sage',
  'cover-terracotta',
  'cover-lavender',
  'cover-ochre',
  'cover-blue',
];

export default function BookCard({ book }) {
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
    </article>
  );
}
