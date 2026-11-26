// Home page: list of issues with search and status filter.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { STATUSES } from '../constants';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [issues, setIssues] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // wait until the user stops typing before calling the API
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      if (status) q.set('status', status);
      if (search.trim()) q.set('search', search.trim());
      api(`/issues?${q}`).then((d) => setIssues(d.issues)).catch((err) => setError(err.message));
    }, 300);
    return () => clearTimeout(t);
  }, [status, search]);

  return (
    <main className="container page">
      <div className="page-header">
        <div>
          <h1>Campus issues</h1>
          <p className="muted">Already reported? Open it and confirm instead of filing a new one.</p>
        </div>
        <Link to="/report" className="btn btn-primary">+ Report an issue</Link>
      </div>

      <div className="card filters">
        <input type="search" placeholder="Search title, description or location…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search issues" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <Alert>{error}</Alert>
      {!issues ? (
        <p className="muted">Loading…</p>
      ) : issues.length === 0 ? (
        <p className="card center">No issues found.</p>
      ) : (
        <div className="issue-grid">
          {issues.map((issue) => (
            <Link key={issue._id} to={`/issues/${issue._id}`} className="card issue-card">
              <div className="spread"><StatusBadge status={issue.status} /><span className="muted small">{issue.category}</span></div>
              <h3>{issue.title}</h3>
              <p className="muted small">📍 {issue.location} · 👥 {issue.confirmedBy.length + 1} affected</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
