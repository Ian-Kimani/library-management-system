import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');

  const updateSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const response = await fetch(`${API_URL.replace(/\/$/, '')}/genres`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Could not load genres (${response.status})`);
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error('The genres response was not a list.');
        }
        setGenres(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setGenreError(error.message || 'Could not load genres.');
        }
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Stacks home">
          <span className="wordmark-icon" aria-hidden="true">S</span>
          <span>stacks<span className="wordmark-period">.</span></span>
        </a>
        <span className="header-note">Your neighborhood library</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">THE LIBRARY CATALOG</p>
          <h1 id="page-title">Find your next<br /><em>favorite</em> read.</h1>
          <p className="hero-description">
            Browse the collection, discover a new world, and let a good book find you.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-book hero-book-back" />
          <div className="hero-book hero-book-front">
            <span>THE<br />ART OF<br />GETTING<br />LOST</span>
            <small>A FIELD GUIDE</small>
          </div>
          <div className="hero-stem" />
        </div>
      </section>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">A WORLD OF STORIES</p>
            <h2 id="catalog-title">Explore the shelves</h2>
          </div>
          <p className="catalog-caption">Good things are waiting between the covers.</p>
        </div>

        <div className="catalog-controls">
          <SearchBar onSearch={updateSearch} />
          <label className="genre-control">
            <span className="sr-only">Filter by genre</span>
            <select
              aria-label="Filter by genre"
              value={genreId}
              onChange={(event) => setGenreId(event.target.value)}
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">⌄</span>
          </label>
        </div>
        {genreError && <p className="inline-notice" role="status">{genreError} The genre filter is unavailable.</p>}

        <BookGrid genreId={genreId} search={search} />
      </section>

      <footer className="site-footer">
        <span>Stacks Library</span>
        <span>Stories make a place feel like home.</span>
      </footer>
    </main>
  );
}
