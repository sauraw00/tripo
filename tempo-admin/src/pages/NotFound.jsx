import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page center-page">
      <div className="stat-card center-content" style={{ maxWidth: 400, padding: '2rem' }}>
        <h2>Page not found</h2>
        <p className="muted" style={{ marginBottom: '1rem' }}>This admin page does not exist.</p>
        <Link to="/" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    </div>
  );
}
