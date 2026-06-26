import { useEffect, useState } from 'react';
import { assetUrl, settingsApi } from '../api/client';

const emptyBank = {
  accountName: '',
  accountNumber: '',
  ifsc: '',
  bankName: '',
  branch: '',
};

export default function Settings() {
  const [form, setForm] = useState({
    companyName: '',
    tagline: '',
    phones: '',
    whatsapp: '',
    email: '',
    socialLinks: [],
    bankDetails: { ...emptyBank },
    upiId: '',
    paymentNotes: '',
  });
  const [previews, setPreviews] = useState({
    logo: '',
    qrCodeImage: '',
    heroBackgroundImage: '',
    heroBackgroundVideo: '',
  });
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    settingsApi
      .get()
      .then((res) => {
        const d = res.data;
        setForm({
          companyName: d.companyName || '',
          tagline: d.tagline || '',
          phones: (d.phones || []).join(', '),
          whatsapp: d.whatsapp || '',
          email: d.email || '',
          socialLinks: d.socialLinks?.length ? d.socialLinks : [{ platform: '', url: '' }],
          bankDetails: { ...emptyBank, ...d.bankDetails },
          upiId: d.upiId || '',
          paymentNotes: d.paymentNotes || '',
        });
        setPreviews({
          logo: d.logo || '',
          qrCodeImage: d.qrCodeImage || '',
          heroBackgroundImage: d.heroBackgroundImage || '',
          heroBackgroundVideo: d.heroBackgroundVideo || '',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateBank = (field, value) => {
    setForm((prev) => ({
      ...prev,
      bankDetails: { ...prev.bankDetails, [field]: value },
    }));
  };

  const updateSocial = (index, field, value) => {
    setForm((prev) => {
      const links = [...prev.socialLinks];
      links[index] = { ...links[index], [field]: value };
      return { ...prev, socialLinks: links };
    });
  };

  const addSocial = () => {
    setForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { platform: '', url: '' }],
    }));
  };

  const removeSocial = (index) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== index),
    }));
  };

  const handleFile = (field, file) => {
    if (!file) return;
    setFiles((prev) => ({ ...prev, [field]: file }));
    setPreviews((prev) => ({ ...prev, [field]: URL.createObjectURL(file) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const fd = new FormData();
      fd.append('companyName', form.companyName);
      fd.append('tagline', form.tagline);
      fd.append('phones', form.phones);
      fd.append('whatsapp', form.whatsapp);
      fd.append('email', form.email);
      fd.append('upiId', form.upiId);
      fd.append('paymentNotes', form.paymentNotes);
      fd.append('bankDetails', JSON.stringify(form.bankDetails));
      fd.append(
        'socialLinks',
        JSON.stringify(form.socialLinks.filter((l) => l.platform && l.url))
      );

      for (const [key, file] of Object.entries(files)) {
        fd.append(key, file);
      }

      const res = await settingsApi.update(fd);
      setMessage(res.message || 'Settings saved');
      setFiles({});
      setPreviews({
        logo: res.data.logo || '',
        qrCodeImage: res.data.qrCodeImage || '',
        heroBackgroundImage: res.data.heroBackgroundImage || '',
        heroBackgroundVideo: res.data.heroBackgroundVideo || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading settings...</p>;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Platform Settings</h2>
        <p>Company info, contact details, and payment configuration.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit} className="settings-form">
        <section className="form-section">
          <h3>Company Profile</h3>
          <div className="form-grid">
            <label>
              Company Name
              <input
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                required
              />
            </label>
            <label>
              Tagline
              <input
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
              />
            </label>
          </div>
          <label className="file-label">
            Logo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile('logo', e.target.files[0])}
            />
            {previews.logo && (
              <img src={assetUrl(previews.logo)} alt="Logo preview" className="img-preview" />
            )}
          </label>
        </section>

        <section className="form-section">
          <h3>Contact</h3>
          <div className="form-grid">
            <label>
              Phone Numbers
              <input
                value={form.phones}
                onChange={(e) => updateField('phones', e.target.value)}
                placeholder="+91 98765 43210, +91 98765 43211"
              />
              <span className="hint">Comma-separated</span>
            </label>
            <label>
              WhatsApp Number
              <input
                value={form.whatsapp}
                onChange={(e) => updateField('whatsapp', e.target.value)}
                placeholder="919876543210"
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>Social Links</h3>
          {form.socialLinks.map((link, i) => (
            <div key={i} className="social-row">
              <input
                placeholder="Platform (e.g. Instagram)"
                value={link.platform}
                onChange={(e) => updateSocial(i, 'platform', e.target.value)}
              />
              <input
                placeholder="URL"
                value={link.url}
                onChange={(e) => updateSocial(i, 'url', e.target.value)}
              />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeSocial(i)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={addSocial}>
            + Add Social Link
          </button>
        </section>

        <section className="form-section">
          <h3>Payment Details</h3>
          <div className="form-grid">
            <label>
              Account Holder Name
              <input
                value={form.bankDetails.accountName}
                onChange={(e) => updateBank('accountName', e.target.value)}
              />
            </label>
            <label>
              Account Number
              <input
                value={form.bankDetails.accountNumber}
                onChange={(e) => updateBank('accountNumber', e.target.value)}
              />
            </label>
            <label>
              IFSC Code
              <input
                value={form.bankDetails.ifsc}
                onChange={(e) => updateBank('ifsc', e.target.value)}
              />
            </label>
            <label>
              Bank Name
              <input
                value={form.bankDetails.bankName}
                onChange={(e) => updateBank('bankName', e.target.value)}
              />
            </label>
            <label>
              Branch
              <input
                value={form.bankDetails.branch}
                onChange={(e) => updateBank('branch', e.target.value)}
              />
            </label>
            <label>
              UPI ID
              <input
                value={form.upiId}
                onChange={(e) => updateField('upiId', e.target.value)}
                placeholder="name@upi"
              />
            </label>
          </div>
          <label className="file-label">
            Payment QR Code
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile('qrCodeImage', e.target.files[0])}
            />
            {previews.qrCodeImage && (
              <img src={assetUrl(previews.qrCodeImage)} alt="QR preview" className="img-preview qr" />
            )}
          </label>
          <label>
            Payment Page Notes
            <textarea
              rows={3}
              value={form.paymentNotes}
              onChange={(e) => updateField('paymentNotes', e.target.value)}
              placeholder="Share payment screenshot on WhatsApp after paying..."
            />
          </label>
        </section>

        <section className="form-section">
          <h3>Hero Media (Home Page)</h3>
          <div className="form-grid">
            <label className="file-label">
              Background Image
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFile('heroBackgroundImage', e.target.files[0])}
              />
              {previews.heroBackgroundImage && (
                <img
                  src={assetUrl(previews.heroBackgroundImage)}
                  alt="Hero bg preview"
                  className="img-preview wide"
                />
              )}
            </label>
            <label className="file-label">
              Background Video
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleFile('heroBackgroundVideo', e.target.files[0])}
              />
              {previews.heroBackgroundVideo && (
                <video src={assetUrl(previews.heroBackgroundVideo)} controls className="video-preview" />
              )}
            </label>
          </div>
        </section>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
