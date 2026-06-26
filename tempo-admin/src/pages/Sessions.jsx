import { useEffect, useState } from 'react';
import { authApi } from '../api/client';

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revoking, setRevoking] = useState(null);

  const loadSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.sessions();
      setSessions(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleRevoke = async (id, isCurrent) => {
    if (!confirm(isCurrent ? 'This will log you out. Continue?' : 'Revoke this session?')) {
      return;
    }

    setRevoking(id);
    try {
      await authApi.revokeSession(id);
      if (isCurrent) {
        localStorage.removeItem('tempo_admin_token');
        window.location.href = '/login';
        return;
      }
      await loadSessions();
    } catch (err) {
      setError(err.message || 'Failed to revoke session');
    } finally {
      setRevoking(null);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="page">
      <header className="page-header">
        <h2>Active Sessions</h2>
        <p>Manage devices logged into your admin account.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading sessions...</p>
      ) : sessions.length === 0 ? (
        <p className="muted">No active sessions.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Device</th>
                <th>IP</th>
                <th>Logged in</th>
                <th>Expires</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <span className="device-cell">
                      {s.userAgent || 'Unknown device'}
                      {s.isCurrent && <span className="badge">Current</span>}
                    </span>
                  </td>
                  <td>{s.ip || '—'}</td>
                  <td>{formatDate(s.createdAt)}</td>
                  <td>{formatDate(s.expiresAt)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={revoking === s.id}
                      onClick={() => handleRevoke(s.id, s.isCurrent)}
                    >
                      {revoking === s.id ? 'Revoking...' : 'Revoke'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
