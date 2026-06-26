import { useEffect, useState } from 'react';
import { contentApi } from '../api/client';

const emptyTestimonial = { name: '', trip: '', text: '', rating: 5, order: 0, isActive: true };
const emptyFaq = { question: '', answer: '', order: 0, isActive: true };

export default function Content() {
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [tForm, setTForm] = useState(emptyTestimonial);
  const [fForm, setFForm] = useState(emptyFaq);
  const [editingT, setEditingT] = useState(null);
  const [editingF, setEditingF] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([contentApi.listTestimonials(), contentApi.listFaqs()])
      .then(([tRes, fRes]) => {
        setTestimonials(tRes.data);
        setFaqs(fRes.data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const resetTForm = () => {
    setTForm(emptyTestimonial);
    setEditingT(null);
  };

  const resetFForm = () => {
    setFForm(emptyFaq);
    setEditingF(null);
  };

  const saveTestimonial = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = editingT
        ? await contentApi.updateTestimonial(editingT, tForm)
        : await contentApi.createTestimonial(tForm);
      setMessage(res.message || 'Saved');
      resetTForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveFaq = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = editingF
        ? await contentApi.updateFaq(editingF, fForm)
        : await contentApi.createFaq(fForm);
      setMessage(res.message || 'Saved');
      resetFForm();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const startEditT = (item) => {
    setEditingT(item._id);
    setTForm({
      name: item.name,
      trip: item.trip || '',
      text: item.text,
      rating: item.rating ?? 5,
      order: item.order ?? 0,
      isActive: item.isActive,
    });
  };

  const startEditF = (item) => {
    setEditingF(item._id);
    setFForm({
      question: item.question,
      answer: item.answer,
      order: item.order ?? 0,
      isActive: item.isActive,
    });
  };

  const removeTestimonial = async (id) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await contentApi.deleteTestimonial(id);
      if (editingT === id) resetTForm();
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const removeFaq = async (id) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await contentApi.deleteFaq(id);
      if (editingF === id) resetFForm();
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p className="muted">Loading content...</p>;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Site Content</h2>
        <p>Manage testimonials and FAQs shown on the home page.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="content-panel">
        <div className="content-panel-head">
          <h3>{editingT ? 'Edit Testimonial' : 'Testimonials'}</h3>
          <span className="muted small">{testimonials.length} total</span>
        </div>

        <form onSubmit={saveTestimonial} className="inline-form-card settings-form">
          <div className="form-grid">
            <label>
              Name
              <input value={tForm.name} onChange={(e) => setTForm({ ...tForm, name: e.target.value })} required />
            </label>
            <label>
              Trip
              <input value={tForm.trip} onChange={(e) => setTForm({ ...tForm, trip: e.target.value })} />
            </label>
            <label>
              Rating
              <input type="number" min={1} max={5} value={tForm.rating} onChange={(e) => setTForm({ ...tForm, rating: Number(e.target.value) })} />
            </label>
            <label>
              Order
              <input type="number" value={tForm.order} onChange={(e) => setTForm({ ...tForm, order: Number(e.target.value) })} />
            </label>
            <label className="full-width">
              Quote
              <textarea rows={3} value={tForm.text} onChange={(e) => setTForm({ ...tForm, text: e.target.value })} required />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={tForm.isActive} onChange={(e) => setTForm({ ...tForm, isActive: e.target.checked })} />
              Active on public site
            </label>
            <div className="form-actions inline">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : editingT ? 'Update' : 'Add'}
              </button>
              {editingT && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetTForm}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Trip</th>
                <th>Quote</th>
                <th>Rating</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.trip || '—'}</td>
                  <td className="cell-quote muted small">&ldquo;{t.text}&rdquo;</td>
                  <td>{'★'.repeat(t.rating || 5)}</td>
                  <td>{t.order}</td>
                  <td>
                    <span className={`badge ${t.isActive ? 'badge-success' : 'badge-muted'}`}>
                      {t.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEditT(t)}>Edit</button>
                    <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => removeTestimonial(t._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!testimonials.length && (
                <tr><td colSpan={7} className="muted">No testimonials yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="content-panel">
        <div className="content-panel-head">
          <h3>{editingF ? 'Edit FAQ' : 'FAQs'}</h3>
          <span className="muted small">{faqs.length} total</span>
        </div>

        <form onSubmit={saveFaq} className="inline-form-card settings-form">
          <div className="form-grid">
            <label className="full-width">
              Question
              <input value={fForm.question} onChange={(e) => setFForm({ ...fForm, question: e.target.value })} required />
            </label>
            <label className="full-width">
              Answer
              <textarea rows={4} value={fForm.answer} onChange={(e) => setFForm({ ...fForm, answer: e.target.value })} required />
            </label>
            <label>
              Order
              <input type="number" value={fForm.order} onChange={(e) => setFForm({ ...fForm, order: Number(e.target.value) })} />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={fForm.isActive} onChange={(e) => setFForm({ ...fForm, isActive: e.target.checked })} />
              Active on public site
            </label>
            <div className="form-actions inline">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving...' : editingF ? 'Update' : 'Add'}
              </button>
              {editingF && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetFForm}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Answer</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {faqs.map((f) => (
                <tr key={f._id}>
                  <td><strong>{f.question}</strong></td>
                  <td className="cell-quote muted small">{f.answer}</td>
                  <td>{f.order}</td>
                  <td>
                    <span className={`badge ${f.isActive ? 'badge-success' : 'badge-muted'}`}>
                      {f.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEditF(f)}>Edit</button>
                    <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => removeFaq(f._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!faqs.length && (
                <tr><td colSpan={5} className="muted">No FAQs yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
