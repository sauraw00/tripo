import { useState } from 'react';
import { Link } from 'react-router-dom';
import { leadsApi } from '../api/client';
import Toast from './Toast';

export default function BookingForm({ tour }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    seats: 1,
    preferredCategory: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const hasCategories = tour.pricingType === 'category' && tour.categories?.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await leadsApi.create({
        tourId: tour._id,
        ...form,
        seats: Number(form.seats),
        preferredCategory: hasCategories ? form.preferredCategory : undefined,
      });
      setToast({ message: res.message || 'Submitted successfully!', type: 'success' });
      setForm({ name: '', phone: '', email: '', seats: 1, preferredCategory: '', message: '' });
    } catch (err) {
      setToast({ message: err.message || 'Something went wrong', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <form className="booking-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </label>
        <label>
          Phone
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>
        <label>
          Seats
          <input
            type="number"
            min="1"
            value={form.seats}
            onChange={(e) => setForm({ ...form, seats: e.target.value })}
            required
          />
        </label>

        {hasCategories && (
          <label>
            Room Category
            <select
              value={form.preferredCategory}
              onChange={(e) => setForm({ ...form, preferredCategory: e.target.value })}
              required
            >
              <option value="">Select category</option>
              {tour.categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} — ₹{c.price.toLocaleString('en-IN')}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          Message <span className="optional">(optional)</span>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Any questions or requests?"
          />
        </label>

        <button type="submit" className="btn btn-primary full-width" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Show Interest'}
        </button>

        <p className="form-note">
          No online payment here. After we confirm, see{' '}
          <Link to="/how-to-pay">How to Pay</Link>.
        </p>
      </form>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </>
  );
}
