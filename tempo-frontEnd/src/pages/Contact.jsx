import { useState } from 'react';
import { contactApi } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { usePageTitle } from '../hooks/usePageTitle';
import Toast from '../components/Toast';

export default function Contact() {
  const { settings } = useSettings();
  usePageTitle('Contact Us');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const wa = settings.whatsapp?.replace(/\D/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await contactApi.create(form);
      setToast({ message: res.message || 'Message sent!', type: 'success' });
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to send', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-panel">
        <h1>Contact Us</h1>
        <p className="lead">Have a question? Reach out and we&apos;ll get back to you.</p>

        <div className="contact-quick">
          {settings.phones?.[0] && (
            <a href={`tel:${settings.phones[0]}`} className="btn btn-glass">
              📞 {settings.phones[0]}
            </a>
          )}
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn btn-primary">
              WhatsApp Us
            </a>
          )}
        </div>

        <form className="booking-form contact-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Phone
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label>
            Subject <span className="optional">(optional)</span>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </label>
          <label>
            Message
            <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </label>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}
