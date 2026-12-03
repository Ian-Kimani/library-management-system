import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const initialForm = {
  spaceId: '',
  date: '',
  startTime: '',
  endTime: '',
};

export default function SpaceBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [spaces, setSpaces] = useState([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpaces() {
      try {
        const response = await fetch(`${API_URL.replace(/\/$/, '')}/bookings/spaces`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Could not load spaces (${response.status}).`);
        const availableSpaces = await response.json();
        if (!Array.isArray(availableSpaces)) throw new Error('Invalid spaces response.');
        setSpaces(availableSpaces);
        if (availableSpaces.length) {
          setForm((current) => ({ ...current, spaceId: current.spaceId || availableSpaces[0].id }));
        } else {
          setIsError(true);
          setMessage('No library spaces are currently available.');
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          setIsError(true);
          setMessage(error.message || 'Unable to load booking spaces.');
        }
      }
    }

    loadSpaces();
    return () => controller.abort();
  }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setMessage('');
  }

  async function submit(event) {
    event.preventDefault();
    const startAt = new Date(`${form.date}T${form.startTime}:00`);
    const endAt = new Date(`${form.date}T${form.endTime}:00`);
    if (endAt <= startAt) {
      setIsError(true);
      setMessage('Choose an end time later than your start time.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    try {
      const response = await fetch(`${API_URL.replace(/\/$/, '')}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
        },
        body: JSON.stringify({
          spaceId: form.spaceId,
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        const errorMessage = Array.isArray(result.message)
          ? result.message.join(' ')
          : result.message;
        throw new Error(errorMessage || `Booking request failed (${response.status}).`);
      }
      await response.json();
      setIsError(false);
      setMessage('Your booking request has been submitted.');
      setForm({ ...initialForm, spaceId: spaces[0]?.id || '' });
    } catch (error) {
      setIsError(true);
      setMessage(error.message || 'We could not submit your booking request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <main className="page-shell detail-shell">
      <Navbar backLink="/" />
      <section className="form-page">
        <p className="eyebrow">MAKE A LITTLE SPACE</p>
        <h1>Book a library space.</h1>
        <p className="auth-intro">Find a quiet corner or a table to share ideas.</p>
        <form className="app-form booking-form" onSubmit={submit}>
          <label>Choose a space
            <select name="spaceId" value={form.spaceId} onChange={updateField} required disabled={!spaces.length}>
              {spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}
            </select>
          </label>
          <label>Date
            <input name="date" type="date" min={minDate} value={form.date} onChange={updateField} required />
          </label>
          <div className="time-fields">
            <label>Start time
              <input name="startTime" type="time" value={form.startTime} onChange={updateField} required />
            </label>
            <label>End time
              <input name="endTime" type="time" value={form.endTime} onChange={updateField} required />
            </label>
          </div>
          {message && <p className={isError ? 'form-error' : 'form-success'} role={isError ? 'alert' : 'status'}>{message}</p>}
          <button className="primary-button" type="submit" disabled={isSubmitting || !spaces.length}>
            {isSubmitting ? 'Submitting…' : 'Submit booking request'}
          </button>
        </form>
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
