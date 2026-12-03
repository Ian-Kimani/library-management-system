import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function responseError(response) {
  const body = await response.json().catch(() => ({}));
  const message = Array.isArray(body.message) ? body.message.join(' ') : body.message;
  return message || `Sign in failed (${response.status}).`;
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL.replace(/\/$/, '')}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error(await responseError(response));
      const result = await response.json();
      if (!result.access_token) throw new Error('The server did not return an access token.');
      localStorage.setItem('access_token', result.access_token);
      if (result.user) localStorage.setItem('user', JSON.stringify(result.user));
      window.dispatchEvent(new Event('auth-change'));
      navigate(location.state?.from?.pathname || '/borrow', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/" />
      <section className="auth-page">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to your library.</h1>
        <p className="auth-intro">Your next chapter is waiting on the shelves.</p>
        <form className="app-form" onSubmit={submit}>
          <label>Email address
            <input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="current-password" required value={form.password} onChange={updateField} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">New to Stacks? <Link to="/register">Create an account</Link></p>
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
