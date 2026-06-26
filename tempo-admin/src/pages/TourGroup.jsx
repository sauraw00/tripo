import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toursApi } from '../api/client';
import RecurrenceModal from '../components/RecurrenceModal';

const statusColors = {
  upcoming: 'badge-upcoming',
  active: 'badge-active',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
};

export default function TourGroup() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [tours, setTours] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRecurrence, setShowRecurrence] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await toursApi.getGroup(groupId);
      setTours(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [groupId]);

  const handleEndSeries = async () => {
    if (!confirm('Mark this recurrence series as ended? No new occurrences expected.')) return;
    try {
      await toursApi.endGroup(groupId);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const sourceTour = tours[0];

  if (loading) return <p className="muted">Loading series...</p>;

  return (
    <div className="page">
      <header className="page-header row-header">
        <div>
          <h2>Recurrence Series</h2>
          <p>{tours.length} occurrence{tours.length !== 1 ? 's' : ''} in this group</p>
          {meta?.isRecurrenceEnded && (
            <span className="badge badge-cancelled">Series ended</span>
          )}
        </div>
        <div className="header-btns">
          {sourceTour && !meta?.isRecurrenceEnded && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowRecurrence(true)}
            >
              + Add Occurrence
            </button>
          )}
          {!meta?.isRecurrenceEnded && (
            <button type="button" className="btn btn-ghost" onClick={handleEndSeries}>
              End Series
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/tours')}>
            Back to tours
          </button>
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Dates</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tours.map((tour) => (
              <tr key={tour._id}>
                <td>
                  <strong>{tour.title}</strong>
                  <br />
                  <span className="muted small">{tour.slug}</span>
                </td>
                <td>
                  {formatDate(tour.startDate)} – {formatDate(tour.endDate)}
                </td>
                <td>
                  <span className={`badge ${statusColors[tour.status]}`}>{tour.status}</span>
                </td>
                <td>
                  <Link to={`/tours/${tour._id}/edit`} className="btn btn-ghost btn-sm">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showRecurrence && sourceTour && (
        <RecurrenceModal
          sourceTourId={sourceTour._id}
          sourceTourTitle={sourceTour.title}
          onClose={() => setShowRecurrence(false)}
          onDone={load}
        />
      )}
    </div>
  );
}
