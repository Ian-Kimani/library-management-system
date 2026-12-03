import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar({ backLink }) {
  const { readingList } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('access_token');

  function signOut() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link className="wordmark" to="/" aria-label="Stacks home">
        <span className="wordmark-icon" aria-hidden="true">S</span>
        <span>stacks<span className="wordmark-period">.</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {backLink ? (
          <Link className="back-link" to={backLink}>← Back to catalog</Link>
        ) : (
          <span className="header-note">Your neighborhood library</span>
        )}
        <Link className="nav-reading-list" to="/reading-list">
          Reading list <span>{readingList.length}</span>
        </Link>
        <Link className="nav-booking" to="/spaces/book">Book a space</Link>
        {token ? (
          <button className="nav-text-button" type="button" onClick={signOut}>Sign out</button>
        ) : (
          <Link className="nav-login" to="/login">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
