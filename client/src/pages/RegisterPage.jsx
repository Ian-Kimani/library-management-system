import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function responseError(response) {
  const body = await response.json().catch(() => ({}));
  const message = Array.isArray(body.message) ? body.message.join(' ') : body.message;
  return message || `Registration failed (${response.status}).`;
}

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL.replace(/\/$/, '')}/auth/register`, {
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
      navigate('/borrow', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/" />
      <section className="auth-page">
        <p className="eyebrow">JOIN THE LIBRARY</p>
        <h1>Make room for stories.</h1>
        <p className="auth-intro">Create your account to request books and book a study space.</p>
        <form className="app-form" onSubmit={submit}>
          <label>Your name
            <input name="name" type="text" autoComplete="name" value={form.name} onChange={updateField} />
          </label>
          <label>Email address
            <input name="email" type="email" autoComplete="email" required value={form.email} onChange={updateField} />
          </label>
          <label>Password
            <input name="password" type="password" autoComplete="new-password" minLength="6" required value={form.password} onChange={updateField} />
            <span className="field-hint">Use at least 6 characters.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">Already a member? <Link to="/login">Sign in</Link></p>
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
