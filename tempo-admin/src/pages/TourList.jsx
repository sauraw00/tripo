import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toursApi } from '../api/client';

const statusColors = {
  upcoming: 'badge-upcoming',
  active: 'badge-active',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

export default function TourList() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await toursApi.list(params);
      setTours(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await toursApi.delete(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this tour?')) return;
    try {
      await toursApi.cancel(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const displayPrice = (tour) => {
    if (tour.pricingType === 'flat') return `₹${tour.flatPrice?.toLocaleString('en-IN')}`;
    if (!tour.categories?.length) return '—';
    const min = Math.min(...tour.categories.map((c) => c.price));
    return `From ₹${min.toLocaleString('en-IN')}`;
  };

  return (
    <div className="page">
      <header className="page-header row-header">
        <div>
          <h2>Tours</h2>
          <p>Create and manage all tour packages.</p>
        </div>
        <Link to="/tours/new" className="btn btn-primary">+ New Tour</Link>
      </header>

      <div className="filters-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            placeholder="Search tours..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-ghost btn-sm">Search</button>
        </form>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="upcoming">Upcoming</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading tours...</p>
      ) : tours.length === 0 ? (
        <p className="muted">No tours yet. Create your first one.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tour</th>
                <th>Dates</th>
                <th>Price</th>
                <th>Status</th>
                <th>Flags</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tours.map((tour) => (
                <tr key={tour._id}>
                  <td>
                    <strong>{tour.title}</strong>
                    <br />
                    <span className="muted small">{tour.destinations?.join(', ')}</span>
                  </td>
                  <td>
                    {formatDate(tour.startDate)} – {formatDate(tour.endDate)}
                    <br />
                    <span className="muted small">{tour.days}D / {tour.nights}N</span>
                  </td>
                  <td>{displayPrice(tour)}</td>
                  <td>
                    <span className={`badge ${statusColors[tour.status]}`}>{tour.status}</span>
                  </td>
                  <td>
                    <div className="flags-cell">
                      {tour.isTrending && <span className="badge badge-featured">Trending</span>}
                      {tour.isFeatured && <span className="badge badge-muted">Featured</span>}
                      {tour.isHidden && <span className="badge badge-hidden">Hidden</span>}
                      {tour.recurrenceGroupId && (
                        <button
                          type="button"
                          className="badge badge-recurring"
                          onClick={() => navigate(`/tours/group/${tour.recurrenceGroupId}`)}
                        >
                          Series
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="actions-cell">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => navigate(`/tours/${tour._id}/edit`)}
                    >
                      Edit
                    </button>
                    {tour.status !== 'cancelled' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCancel(tour._id)}
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(tour._id, tour.title)}
                    >
                      Delete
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
