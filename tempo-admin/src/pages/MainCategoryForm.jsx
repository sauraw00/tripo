import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { assetUrl, mainCategoriesApi } from '../api/client';

export default function MainCategoryForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    isActive: true,
    order: 0,
  });

  const [mainPreview, setMainPreview] = useState('');
  const [mainFile, setMainFile] = useState(null);
  const [existingSubImages, setExistingSubImages] = useState([]);
  const [existingVideos, setExistingVideos] = useState([]);
  const [subFiles, setSubFiles] = useState([]);
  const [videoFiles, setVideoFiles] = useState([]);

  useEffect(() => {
    if (!isEdit) return;
    mainCategoriesApi
      .get(id)
      .then((res) => {
        const d = res.data;
        setForm({
          title: d.title,
          description: d.description || '',
          isActive: d.isActive,
          order: d.order ?? 0,
        });
        setMainPreview(d.mainImage || '');
        setExistingSubImages(d.subImages || []);
        setExistingVideos(d.videos || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const buildFormData = () => {
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('isActive', String(form.isActive));
    fd.append('order', String(form.order));
    fd.append('existingSubImages', JSON.stringify(existingSubImages));
    fd.append('existingVideos', JSON.stringify(existingVideos));
    if (mainFile) fd.append('mainImage', mainFile);
    subFiles.forEach((f) => fd.append('subImages', f));
    videoFiles.forEach((f) => fd.append('videos', f));
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const fd = buildFormData();
      const res = isEdit
        ? await mainCategoriesApi.update(id, fd)
        : await mainCategoriesApi.create(fd);
      setMessage(res.message || 'Saved');
      if (!isEdit) {
        navigate(`/main-categories/${res.data._id}/edit`, { replace: true });
      } else {
        setMainPreview(res.data.mainImage || '');
        setExistingSubImages(res.data.subImages || []);
        setExistingVideos(res.data.videos || []);
        setMainFile(null);
        setSubFiles([]);
        setVideoFiles([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading category...</p>;

  return (
    <div className="page">
      <header className="page-header">
        <h2>{isEdit ? 'Edit Main Category' : 'Create Main Category'}</h2>
        <p>Used on the home hero slider and category listing pages.</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit} className="settings-form">
        <section className="form-section">
          <div className="form-grid">
            <label className="full-width">
              Title
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </label>
            <label className="full-width">
              Description
              <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label>
              Display Order
              <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (visible on public site)
            </label>
          </div>

          <label className="file-label">
            Main Image (required)
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files[0];
                if (f) {
                  setMainFile(f);
                  setMainPreview(URL.createObjectURL(f));
                }
              }}
            />
            {mainPreview && <img src={assetUrl(mainPreview)} alt="" className="img-preview wide" />}
          </label>

          <label className="file-label">
            Sub Images (optional)
            <input type="file" accept="image/*" multiple onChange={(e) => setSubFiles(Array.from(e.target.files))} />
          </label>
          {existingSubImages.length > 0 && (
            <div className="gallery-grid">
              {existingSubImages.map((img, i) => (
                <div key={img} className="gallery-thumb">
                  <img src={assetUrl(img)} alt="" />
                  <button type="button" onClick={() => setExistingSubImages((p) => p.filter((_, j) => j !== i))}>✕</button>
                </div>
              ))}
            </div>
          )}

          <label className="file-label">
            Videos (optional)
            <input type="file" accept="video/*" multiple onChange={(e) => setVideoFiles(Array.from(e.target.files))} />
          </label>
          {existingVideos.length > 0 && (
            <ul className="muted small">
              {existingVideos.map((v, i) => (
                <li key={v}>
                  {v}{' '}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExistingVideos((p) => p.filter((_, j) => j !== i))}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/main-categories')}>
            Back
          </button>
        </div>
      </form>
    </div>
  );
}
