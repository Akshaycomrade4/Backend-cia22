// One issue: details, confirm button, timeline, and admin controls.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { DEPARTMENTS, STATUSES } from '../constants';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/Alert';
import StatusBadge from '../components/StatusBadge';

export default function IssueDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    api(`/issues/${id}`).then((d) => setIssue(d.issue)).catch((err) => setError(err.message));
  }, [id]);

  // Send a request and show the updated issue the server returns
  async function run(path, method, body) {
    setBusy(true);
    setError('');
    try {
      setIssue((await api(`/issues/${id}${path}`, { method, body })).issue);
      setNote('');
      setNewStatus('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!issue) {
    return <main className="container page">{error ? <Alert>{error}</Alert> : <p className="muted">Loading…</p>}</main>;
  }

  const isReporter = issue.reportedBy?._id === user.id;
  const hasConfirmed = issue.confirmedBy.includes(user.id);
  const resolved = issue.status === 'Resolved';

  return (
    <main className="container page narrow">
      <Link to="/">← All issues</Link>
      <Alert>{error}</Alert>

      <article className="card">
        <div className="spread"><StatusBadge status={issue.status} /><span className="muted small">{issue.category}</span></div>
        <h1>{issue.title}</h1>
        <p className="muted">📍 {issue.location} · Reported by {issue.reportedBy?.name}</p>
        <p className="description">{issue.description}</p>
        <p><strong>Assigned to:</strong> {issue.assignedTo || 'Not assigned yet'}</p>
        <p><strong>Students affected:</strong> {issue.confirmedBy.length + 1}</p>

        {/* Confirming instead of filing a duplicate report */}
        {!resolved && !isReporter && (
          hasConfirmed
            ? <p className="success-text">✓ You confirmed you're facing this too</p>
            : <button className="btn btn-secondary" disabled={busy} onClick={() => run('/confirm', 'POST')}>I'm facing this too</button>
        )}
      </article>

      {isAdmin && (
        <section className="card admin-panel">
          <h2>Manage issue</h2>
          <div className="inline-form">
            <select value={department} onChange={(e) => setDepartment(e.target.value)} aria-label="Department" disabled={resolved}>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
            <button className="btn btn-primary" disabled={busy || resolved} onClick={() => run('/assign', 'PATCH', { assignedTo: department })}>Assign</button>
          </div>
          <div className="inline-form">
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} aria-label="New status">
              <option value="">Change status…</option>
              {STATUSES.filter((s) => s !== issue.status).map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary" disabled={busy || !newStatus} onClick={() => run('/status', 'PATCH', { status: newStatus, note })}>Update</button>
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Note for the timeline (optional)" aria-label="Note" />
        </section>
      )}

      <section className="card">
        <h2>Timeline</h2>
        <ol className="timeline">
          {issue.history.map((h, i) => (
            <li key={i}>
              <StatusBadge status={h.status} />
              <div>
                <p>{h.note}</p>
                <p className="muted small">{h.changedBy?.name} · {new Date(h.changedAt).toLocaleString()}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
