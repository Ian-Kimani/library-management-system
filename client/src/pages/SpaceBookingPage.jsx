import { useState } from 'react';
import Navbar from '../components/Navbar.jsx';

const STORAGE_KEY = 'spaceBookingRequests';
const spaces = ['Quiet Reading Room', 'Study Room A', 'Study Room B', 'Community Table'];

const initialForm = {
  space: spaces[0],
  date: '',
  startTime: '',
  endTime: '',
};

export default function SpaceBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setMessage('');
  }

  function submit(event) {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setIsError(true);
      setMessage('Choose an end time later than your start time.');
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const requests = Array.isArray(saved) ? saved : [];
      requests.push({ ...form, id: `${Date.now()}`, requestedAt: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
      setIsError(false);
      setMessage('Your space booking request has been saved on this device.');
      setForm(initialForm);
    } catch {
      setIsError(true);
      setMessage('We could not save your booking request. Please try again.');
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
            <select name="space" value={form.space} onChange={updateField} required>
              {spaces.map((space) => <option key={space} value={space}>{space}</option>)}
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
          <button className="primary-button" type="submit">Submit booking request</button>
          <p className="form-footnote">Requests are saved on this device for now.</p>
        </form>
      </section>
      <footer className="site-footer"><span>Stacks Library</span><span>Stories make a place feel like home.</span></footer>
    </main>
  );
}
