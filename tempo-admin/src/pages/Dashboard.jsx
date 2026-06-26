import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../api/client';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi
      .getStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading dashboard...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return null;

  return (
    <div className="page">
      <header className="page-header row-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview of tours, bookings, and leads.</p>
        </div>
        <div className="header-btns">
          <Link to="/leads" className="btn btn-ghost btn-sm">
            Leads {stats.newLeads > 0 && `(${stats.newLeads})`}
          </Link>
          <Link to="/bookings" className="btn btn-ghost btn-sm">
            Bookings {stats.pendingBookings > 0 && `(${stats.pendingBookings})`}
          </Link>
        </div>
      </header>

      <div className="stat-grid">
        <div className="stat-card highlight">
          <span className="stat-label">Confirmed Bookings</span>
          <span className="stat-value">{stats.confirmedBookings}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Tours</span>
          <span className="stat-value">{stats.activeToursCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Upcoming Tours</span>
          <span className="stat-value">{stats.upcomingToursCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Main Categories</span>
          <span className="stat-value">{stats.mainCategoriesCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Trending Tours</span>
          <span className="stat-value">{stats.trendingToursCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">New Leads</span>
          <span className="stat-value">{stats.newLeads}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pending Bookings</span>
          <span className="stat-value">{stats.pendingBookings}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Testimonials</span>
          <span className="stat-value">{stats.testimonialsCount}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">FAQs</span>
          <span className="stat-value">{stats.faqsCount}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <h3>Active Tours</h3>
          {stats.activeTours.length === 0 ? (
            <p className="muted">No tours are active right now.</p>
          ) : (
            <ul className="dash-list">
              {stats.activeTours.map((t) => (
                <li key={t._id}>
                  <strong>{t.title}</strong>
                  <span className="muted small">
                    {formatDate(t.startDate)} – {formatDate(t.endDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-panel">
          <h3>Upcoming Tours</h3>
          {stats.upcomingTours.length === 0 ? (
            <p className="muted">No upcoming tours scheduled.</p>
          ) : (
            <ul className="dash-list">
              {stats.upcomingTours.map((t) => (
                <li key={t._id}>
                  <Link to={`/tours/${t._id}/edit`}>
                    <strong>{t.title}</strong>
                  </Link>
                  <span className="muted small">
                    {formatDate(t.startDate)} – {formatDate(t.endDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/tours" className="dash-link">View all tours →</Link>
        </section>

        <section className="dashboard-panel">
          <h3>Quick Actions</h3>
          <div className="dash-actions">
            <Link to="/main-categories/new" className="btn btn-ghost btn-sm">Add Main Category</Link>
            <Link to="/main-categories" className="btn btn-ghost btn-sm">Manage Categories</Link>
            <Link to="/content" className="btn btn-ghost btn-sm">Edit Testimonials & FAQ</Link>
            <Link to="/tours/new" className="btn btn-ghost btn-sm">Create Tour</Link>
          </div>
        </section>

        <section className="dashboard-panel wide">
          <h3>Top Performing Tours</h3>
          {stats.topTours.length === 0 ? (
            <p className="muted">No confirmed bookings yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tour</th>
                    <th>Bookings</th>
                    <th>Seats</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topTours.map((t) => (
                    <tr key={t.tourId}>
                      <td><strong>{t.title}</strong></td>
                      <td>{t.bookingCount}</td>
                      <td>{t.seats}</td>
                      <td>{formatCurrency(t.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
