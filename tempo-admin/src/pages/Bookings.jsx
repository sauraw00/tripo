import { useEffect, useState } from 'react';
import { bookingsApi } from '../api/client';

const statusOptions = ['pending', 'confirmed', 'cancelled'];

const statusColors = {
  pending: 'badge-upcoming',
  confirmed: 'badge-active',
  cancelled: 'badge-cancelled',
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await bookingsApi.list(params);
      setBookings(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      await bookingsApi.update(id, { status });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAmountChange = async (id, amount) => {
    try {
      await bookingsApi.update(id, { amount: amount ? Number(amount) : null });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="page">
      <header className="page-header">
        <h2>Bookings</h2>
        <p>Confirmed reservations converted from leads.</p>
      </header>

      <div className="filters-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p className="muted">No bookings yet. Convert a lead to create one.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Tour</th>
                <th>Seats</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    <strong>{b.name}</strong>
                    <br />
                    <span className="muted small">{b.phone}</span>
                  </td>
                  <td>
                    {b.tourTitle}
                    {b.preferredCategory && (
                      <>
                        <br />
                        <span className="muted small">{b.preferredCategory}</span>
                      </>
                    )}
                  </td>
                  <td>{b.seats}</td>
                  <td>
                    <input
                      type="number"
                      className="inline-input"
                      defaultValue={b.amount ?? ''}
                      placeholder="—"
                      onBlur={(e) => {
                        const val = e.target.value;
                        if (val !== String(b.amount ?? '')) {
                          handleAmountChange(b._id, val);
                        }
                      }}
                    />
                  </td>
                  <td>
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b._id, e.target.value)}
                      className={`status-select ${statusColors[b.status]}`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="muted small">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
