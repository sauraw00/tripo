import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toursApi } from '../api/client';

export default function RecurrenceModal({ sourceTourId, sourceTourTitle, onClose, onDone }) {
  const navigate = useNavigate();
  const [step, setStep] = useState('ask');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDuplicate = async () => {
    setLoading(true);
    setError('');
    try {
      await toursApi.initRecurrence(sourceTourId);
      const res = await toursApi.duplicate(sourceTourId, { startDate, endDate });
      return res.data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleNoRecurring = () => {
    onDone?.();
    onClose();
  };

  const handleYesRecurring = async () => {
    setError('');
    try {
      await toursApi.initRecurrence(sourceTourId);
      setStep('dates');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDatesNext = () => {
    if (!startDate || !endDate) {
      setError('Please select both dates');
      return;
    }
    if (endDate < startDate) {
      setError('End date must be after start date');
      return;
    }
    setError('');
    setStep('details');
  };

  const handleNoChangeDetails = async () => {
    const created = await handleDuplicate();
    if (created) setStep('another');
  };

  const handleYesChangeDetails = async () => {
    const created = await handleDuplicate();
    if (created) {
      onClose();
      navigate(`/tours/${created._id}/edit`, {
        state: { fromRecurrence: true, sourceTourId },
      });
    }
  };

  const handleAnotherYes = () => {
    setStartDate('');
    setEndDate('');
    setError('');
    setStep('dates');
  };

  const handleAnotherNo = () => {
    onDone?.();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {step === 'ask' && (
          <>
            <h3>Is this a recurring tour?</h3>
            <p className="muted">
              Tour &quot;{sourceTourTitle}&quot; was saved. Add future occurrences with different dates?
            </p>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={handleYesRecurring}>
                Yes, add occurrences
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleNoRecurring}>
                No, done
              </button>
            </div>
          </>
        )}

        {step === 'dates' && (
          <>
            <h3>Next occurrence dates</h3>
            <p className="muted">Pick the start and end date for the new occurrence.</p>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="modal-form">
              <label>
                Start Date
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </label>
              <label>
                End Date
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </label>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={handleDatesNext}>
                Continue
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleAnotherNo}>
                Cancel
              </button>
            </div>
          </>
        )}

        {step === 'details' && (
          <>
            <h3>Change details for this occurrence?</h3>
            <p className="muted">
              Itinerary (Day 1, Day 2…) will be copied as-is. You can change pricing, inclusions, etc.
            </p>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled={loading}
                onClick={handleYesChangeDetails}
              >
                {loading ? 'Creating...' : 'Yes, let me edit'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={loading}
                onClick={handleNoChangeDetails}
              >
                {loading ? 'Creating...' : 'No, duplicate as-is'}
              </button>
            </div>
          </>
        )}

        {step === 'another' && (
          <>
            <h3>Occurrence created</h3>
            <p className="muted">Add another occurrence with different dates?</p>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary" onClick={handleAnotherYes}>
                Yes, add another
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleAnotherNo}>
                No, finished
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
