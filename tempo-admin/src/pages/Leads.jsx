import { useEffect, useState } from 'react';
import { leadsApi } from '../api/client';

const statusOptions = ['new', 'contacted', 'converted', 'closed'];

const statusColors = {
  new: 'badge-upcoming',
  contacted: 'badge-active',
  converted: 'badge-featured',
  closed: 'badge-completed',
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [converting, setConverting] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await leadsApi.list(params);
      setLeads(res.data);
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
      await leadsApi.update(id, { status });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConvert = async (id) => {
    const amount = prompt('Booking amount (INR, optional):');
    setConverting(id);
    try {
      await leadsApi.convert(id, {
        amount: amount && amount.trim() ? Number(amount) : undefined,
      });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setConverting(null);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="page">
      <header className="page-header">
        <h2>Leads</h2>
        <p>Booking interest submissions from the public website.</p>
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
        <p className="muted">Loading leads...</p>
      ) : leads.length === 0 ? (
        <p className="muted">No leads yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Tour</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Date</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id}>
                  <td>
                    <strong>{lead.name}</strong>
                    <br />
                    <a href={`tel:${lead.phone}`} className="muted small">{lead.phone}</a>
                    <br />
                    <a href={`mailto:${lead.email}`} className="muted small">{lead.email}</a>
                    {lead.message && (
                      <p className="muted small message-preview">{lead.message}</p>
                    )}
                  </td>
                  <td>
                    {lead.tourTitle}
                    {lead.preferredCategory && (
                      <>
                        <br />
                        <span className="muted small">{lead.preferredCategory}</span>
                      </>
                    )}
                  </td>
                  <td>{lead.seats}</td>
                  <td>
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                      className={`status-select ${statusColors[lead.status]}`}
                      disabled={lead.status === 'converted'}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="muted small">{formatDate(lead.createdAt)}</td>
                  <td className="actions-cell">
                    {lead.status !== 'converted' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={converting === lead._id}
                        onClick={() => handleConvert(lead._id)}
                      >
                        {converting === lead._id ? '...' : 'Convert'}
                      </button>
                    )}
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
