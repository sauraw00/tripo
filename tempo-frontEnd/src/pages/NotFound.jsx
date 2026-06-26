import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page Not Found');

  return (
    <div className="page-container center-page">
      <div className="glass-panel center-content">
        <h1>404</h1>
        <p className="lead">This page does not exist — but adventure does.</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    </div>
  );
}
