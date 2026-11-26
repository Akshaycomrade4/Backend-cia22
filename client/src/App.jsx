import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import ReportIssue from './pages/ReportIssue';
import IssueDetail from './pages/IssueDetail';

export default function App() {
  const { user, checking, logout } = useAuth();
  if (checking) return <p className="center muted">Loading…</p>;

  // Logged-out users only see the login / sign-up page
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand">FixMyCampus</Link>
          <nav>
            <NavLink to="/" end>All issues</NavLink>
            <NavLink to="/report">Report issue</NavLink>
            <span className="muted">{user.name}{user.role === 'admin' && ' (Admin)'}</span>
            <button className="btn btn-light btn-sm" onClick={logout}>Log out</button>
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/issues/:id" element={<IssueDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
