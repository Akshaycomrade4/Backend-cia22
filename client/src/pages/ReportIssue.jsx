// Form for reporting a new issue.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { CATEGORIES } from '../constants';
import Alert from '../components/Alert';

export default function ReportIssue() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', location: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Same rules as the server, so mistakes show before submitting
  function validate() {
    const errs = {};
    const len = (v) => v.trim().length;
    if (len(form.title) < 5 || len(form.title) > 100) errs.title = 'Title must be 5–100 characters';
    if (len(form.description) < 10 || len(form.description) > 1000) errs.description = 'Description must be 10–1000 characters';
    if (!form.category) errs.category = 'Choose a category';
    if (len(form.location) < 2 || len(form.location) > 100) errs.location = 'Location must be 2–100 characters';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    setError('');
    try {
      const { issue } = await api('/issues', { method: 'POST', body: form });
      navigate(`/issues/${issue._id}`);
    } catch (err) {
      setError(err.message);
      setErrors(err.fieldErrors);
    } finally {
      setBusy(false);
    }
  }

  const err = (name) => errors[name] && <p className="field-error">{errors[name]}</p>;

  return (
    <main className="container page narrow">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1>Report an issue</h1>
        <p className="muted">Please check the issue list first. If it's already there, confirm it instead.</p>
        <Alert>{error}</Alert>

        <label htmlFor="title">Title</label>
        <input id="title" name="title" value={form.title} onChange={update} maxLength={100}
          placeholder="e.g. Projector not working in Room 204" className={errors.title ? 'invalid' : ''} />
        {err('title')}

        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={form.category} onChange={update} className={errors.category ? 'invalid' : ''}>
          <option value="">Choose…</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        {err('category')}

        <label htmlFor="location">Location</label>
        <input id="location" name="location" value={form.location} onChange={update} maxLength={100}
          placeholder="e.g. Block A, Room 204" className={errors.location ? 'invalid' : ''} />
        {err('location')}

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={5} value={form.description} onChange={update}
          maxLength={1000} className={errors.description ? 'invalid' : ''} />
        {err('description')}

        <button className="btn btn-primary btn-block" disabled={busy}>Submit report</button>
      </form>
    </main>
  );
}
