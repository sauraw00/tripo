import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { assetUrl, mainCategoriesApi, toursApi } from '../api/client';
import ItineraryEditor from '../components/ItineraryEditor';
import RecurrenceModal from '../components/RecurrenceModal';

const emptyPoint = () => ({ label: '', time: '' });
const emptyCategory = () => ({ name: '', price: '' });

function linesToText(arr) {
  return (arr || []).join('\n');
}

function textToLines(text) {
  return text.split('\n').map((s) => s.trim()).filter(Boolean);
}

export default function TourForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [recurrenceGroupId, setRecurrenceGroupId] = useState(null);
  const [showRecurrenceModal, setShowRecurrenceModal] = useState(false);
  const [savedTour, setSavedTour] = useState(null);
  const [showAddOccurrence, setShowAddOccurrence] = useState(false);

  const [form, setForm] = useState({
    title: '',
    startDate: '',
    endDate: '',
    days: 3,
    nights: 2,
    destinations: '',
    pricingType: 'flat',
    flatPrice: '',
    categories: [emptyCategory()],
    pickupPoints: [emptyPoint()],
    dropPoints: [emptyPoint()],
    itinerary: [],
    inclusions: '',
    exclusions: '',
    thingsToCarry: '',
    notes: '',
    description: '',
    isFeatured: false,
    isTrending: false,
    isHidden: false,
    mainCategoryIds: [],
  });

  const [allMainCategories, setAllMainCategories] = useState([]);

  const [existingGallery, setExistingGallery] = useState([]);
  const [heroPreview, setHeroPreview] = useState('');
  const [heroFile, setHeroFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [videoPreview, setVideoPreview] = useState('');
  const [videoFile, setVideoFile] = useState(null);

  useEffect(() => {
    mainCategoriesApi.list().then((res) => setAllMainCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    toursApi
      .get(id)
      .then((res) => {
        const d = res.data;
        setForm({
          title: d.title,
          startDate: d.startDate?.slice(0, 10),
          endDate: d.endDate?.slice(0, 10),
          days: d.days,
          nights: d.nights,
          destinations: (d.destinations || []).join(', '),
          pricingType: d.pricingType,
          flatPrice: d.flatPrice ?? '',
          categories: d.categories?.length ? d.categories : [emptyCategory()],
          pickupPoints: d.pickupPoints?.length ? d.pickupPoints : [emptyPoint()],
          dropPoints: d.dropPoints?.length ? d.dropPoints : [emptyPoint()],
          itinerary: d.itinerary || [],
          inclusions: linesToText(d.inclusions),
          exclusions: linesToText(d.exclusions),
          thingsToCarry: linesToText(d.thingsToCarry),
          notes: linesToText(d.notes),
          description: d.description || '',
          isFeatured: d.isFeatured,
          isTrending: d.isTrending || false,
          isHidden: d.isHidden,
          mainCategoryIds: (d.mainCategories || []).map((c) => (typeof c === 'object' ? c._id : c)),
        });
        setExistingGallery(d.gallery || []);
        setHeroPreview(d.heroImage || '');
        setVideoPreview(d.video || '');
        setRecurrenceGroupId(d.recurrenceGroupId || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const updateListItem = (field, index, key, value) => {
    setForm((prev) => {
      const list = [...prev[field]];
      list[index] = { ...list[index], [key]: value };
      return { ...prev, [field]: list };
    });
  };

  const addListItem = (field, empty) => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], empty()] }));
  };

  const removeListItem = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const removeGalleryImage = (index) => {
    setExistingGallery((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (location.state?.fromRecurrence && location.state?.sourceTourId) {
      setShowAddOccurrence(true);
    }
  }, [location.state]);

  const buildFormData = () => {
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('startDate', form.startDate);
    fd.append('endDate', form.endDate);
    fd.append('days', String(form.days));
    fd.append('nights', String(form.nights));
    fd.append(
      'destinations',
      JSON.stringify(form.destinations.split(',').map((s) => s.trim()).filter(Boolean))
    );
    fd.append('pricingType', form.pricingType);
    fd.append('isFeatured', String(form.isFeatured));
    fd.append('isTrending', String(form.isTrending));
    fd.append('isHidden', String(form.isHidden));
    fd.append('description', form.description);
    fd.append('mainCategoryIds', JSON.stringify(form.mainCategoryIds));

    if (form.pricingType === 'flat') {
      fd.append('flatPrice', String(form.flatPrice));
    } else {
      fd.append(
        'categories',
        JSON.stringify(
          form.categories
            .filter((c) => c.name && c.price !== '')
            .map((c) => ({ name: c.name, price: Number(c.price) }))
        )
      );
    }

    fd.append('pickupPoints', JSON.stringify(form.pickupPoints.filter((p) => p.label)));
    fd.append('dropPoints', JSON.stringify(form.dropPoints.filter((p) => p.label)));
    fd.append('itinerary', JSON.stringify(form.itinerary));
    fd.append('inclusions', form.inclusions);
    fd.append('exclusions', form.exclusions);
    fd.append('thingsToCarry', form.thingsToCarry);
    fd.append('notes', form.notes);
    fd.append('existingGallery', JSON.stringify(existingGallery));

    if (heroFile) fd.append('heroImage', heroFile);
    if (videoFile) fd.append('video', videoFile);
    galleryFiles.forEach((f) => fd.append('gallery', f));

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
        ? await toursApi.update(id, fd)
        : await toursApi.create(fd);

      setMessage(res.message || 'Saved');
      if (!isEdit) {
        setSavedTour(res.data);
        navigate(`/tours/${res.data._id}/edit`, { replace: true });
        setShowRecurrenceModal(true);
      } else {
        setHeroPreview(res.data.heroImage || '');
        setVideoPreview(res.data.video || '');
        setExistingGallery(res.data.gallery || []);
        setRecurrenceGroupId(res.data.recurrenceGroupId || null);
        setHeroFile(null);
        setGalleryFiles([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading tour...</p>;

  return (
    <div className="page">
      <header className="page-header row-header">
        <div>
          <h2>{isEdit ? 'Edit Tour' : 'Create Tour'}</h2>
          <p>Fill in all tour details. Itinerary uses Day 1, Day 2 format.</p>
        </div>
        {isEdit && recurrenceGroupId && (
          <Link to={`/tours/group/${recurrenceGroupId}`} className="btn btn-ghost">
            View Series
          </Link>
        )}
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit} className="settings-form tour-form">
        <section className="form-section">
          <h3>Basic Info</h3>
          <div className="form-grid">
            <label className="full-width">
              Title
              <input value={form.title} onChange={(e) => update('title', e.target.value)} required />
            </label>
            <label>
              Start Date
              <input type="date" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} required />
            </label>
            <label>
              End Date
              <input type="date" value={form.endDate} onChange={(e) => update('endDate', e.target.value)} required />
            </label>
            <label>
              Days
              <input type="number" min="1" value={form.days} onChange={(e) => update('days', Number(e.target.value))} required />
            </label>
            <label>
              Nights
              <input type="number" min="0" value={form.nights} onChange={(e) => update('nights', Number(e.target.value))} required />
            </label>
            <label className="full-width">
              Destinations
              <input
                value={form.destinations}
                onChange={(e) => update('destinations', e.target.value)}
                placeholder="Delhi, Manali, Solang Valley"
              />
              <span className="hint">Comma-separated</span>
            </label>
            <label className="full-width">
              Description
              <textarea rows={4} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Full tour description for detail page" />
            </label>
          </div>

          <div className="media-upload-grid">
            <label className="file-label">
              Hero Image
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (f) {
                    setHeroFile(f);
                    setHeroPreview(URL.createObjectURL(f));
                  }
                }}
              />
              {heroPreview && <img src={assetUrl(heroPreview)} alt="" className="img-preview wide" />}
            </label>

            <label className="file-label">
              Gallery Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setGalleryFiles(Array.from(e.target.files))}
              />
              {existingGallery.length > 0 && (
                <div className="gallery-grid">
                  {existingGallery.map((img, i) => (
                    <div key={img} className="gallery-thumb">
                      <img src={assetUrl(img)} alt="" />
                      <button type="button" onClick={() => removeGalleryImage(i)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </label>

            <label className="file-label">
              Tour Video (optional)
              <input
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (f) {
                    setVideoFile(f);
                    setVideoPreview(URL.createObjectURL(f));
                  }
                }}
              />
              {videoPreview && (
                <video src={assetUrl(videoPreview)} controls className="video-preview" />
              )}
            </label>
          </div>

          {allMainCategories.length > 0 && (
            <label className="full-width">
              Main Categories
              <div className="checkbox-group">
                {allMainCategories.map((c) => (
                  <label key={c._id} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.mainCategoryIds.includes(c._id)}
                      onChange={(e) => {
                        const ids = e.target.checked
                          ? [...form.mainCategoryIds, c._id]
                          : form.mainCategoryIds.filter((id) => id !== c._id);
                        update('mainCategoryIds', ids);
                      }}
                    />
                    {c.title}
                  </label>
                ))}
              </div>
            </label>
          )}
        </section>

        <section className="form-section">
          <h3>Pickup & Drop Points</h3>
          <h4 className="sub-heading">Pickup Points</h4>
          {form.pickupPoints.map((p, i) => (
            <div key={i} className="social-row">
              <input placeholder="Location label" value={p.label} onChange={(e) => updateListItem('pickupPoints', i, 'label', e.target.value)} />
              <input placeholder="Time" value={p.time} onChange={(e) => updateListItem('pickupPoints', i, 'time', e.target.value)} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeListItem('pickupPoints', i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addListItem('pickupPoints', emptyPoint)}>+ Add Pickup</button>

          <h4 className="sub-heading">Drop Points</h4>
          {form.dropPoints.map((p, i) => (
            <div key={i} className="social-row">
              <input placeholder="Location label" value={p.label} onChange={(e) => updateListItem('dropPoints', i, 'label', e.target.value)} />
              <input placeholder="Time" value={p.time} onChange={(e) => updateListItem('dropPoints', i, 'time', e.target.value)} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeListItem('dropPoints', i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => addListItem('dropPoints', emptyPoint)}>+ Add Drop</button>
        </section>

        <section className="form-section">
          <h3>Pricing (INR)</h3>
          <div className="pricing-toggle">
            <label>
              <input
                type="radio"
                checked={form.pricingType === 'flat'}
                onChange={() => update('pricingType', 'flat')}
              />
              Flat price for all
            </label>
            <label>
              <input
                type="radio"
                checked={form.pricingType === 'category'}
                onChange={() => update('pricingType', 'category')}
              />
              Category-based pricing
            </label>
          </div>

          {form.pricingType === 'flat' ? (
            <label>
              Price (₹)
              <input type="number" min="0" value={form.flatPrice} onChange={(e) => update('flatPrice', e.target.value)} required />
            </label>
          ) : (
            <>
              {form.categories.map((c, i) => (
                <div key={i} className="social-row">
                  <input placeholder="Category name" value={c.name} onChange={(e) => updateListItem('categories', i, 'name', e.target.value)} />
                  <input type="number" placeholder="Price" value={c.price} onChange={(e) => updateListItem('categories', i, 'price', e.target.value)} />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeListItem('categories', i)}>Remove</button>
                </div>
              ))}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => addListItem('categories', emptyCategory)}>+ Add Category</button>
            </>
          )}
        </section>

        <section className="form-section">
          <h3>Itinerary</h3>
          <ItineraryEditor items={form.itinerary} onChange={(items) => update('itinerary', items)} />
        </section>

        <section className="form-section">
          <h3>Details</h3>
          <div className="details-grid">
            <label>
              Inclusions <span className="hint">One per line</span>
              <textarea rows={5} value={form.inclusions} onChange={(e) => update('inclusions', e.target.value)} />
            </label>
            <label>
              Exclusions <span className="hint">One per line</span>
              <textarea rows={5} value={form.exclusions} onChange={(e) => update('exclusions', e.target.value)} />
            </label>
            <label>
              Things to Carry <span className="hint">One per line</span>
              <textarea rows={5} value={form.thingsToCarry} onChange={(e) => update('thingsToCarry', e.target.value)} />
            </label>
            <label>
              Notes <span className="hint">One per line</span>
              <textarea rows={5} value={form.notes} onChange={(e) => update('notes', e.target.value)} />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h3>Visibility</h3>
          <label className="checkbox-label">
            <input type="checkbox" checked={form.isTrending} onChange={(e) => update('isTrending', e.target.checked)} />
            Trending (shown in home trending slider)
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => update('isFeatured', e.target.checked)} />
            Featured (legacy flag)
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={form.isHidden} onChange={(e) => update('isHidden', e.target.checked)} />
            Hidden (draft — not visible on public site)
          </label>
        </section>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update Tour' : 'Create Tour'}
          </button>
          {isEdit && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAddOccurrence(true)}
            >
              Add Occurrence
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/tours')}>
            Back to list
          </button>
        </div>
      </form>

      {showRecurrenceModal && savedTour && (
        <RecurrenceModal
          sourceTourId={savedTour._id}
          sourceTourTitle={savedTour.title}
          onClose={() => setShowRecurrenceModal(false)}
          onDone={async () => {
            setShowRecurrenceModal(false);
            try {
              const res = await toursApi.get(savedTour._id);
              setRecurrenceGroupId(res.data.recurrenceGroupId);
            } catch {
              /* ignore */
            }
          }}
        />
      )}

      {showAddOccurrence && id && form.title && (
        <RecurrenceModal
          sourceTourId={id}
          sourceTourTitle={form.title}
          onClose={() => setShowAddOccurrence(false)}
          onDone={() => {
            setShowAddOccurrence(false);
            toursApi.get(id).then((res) => setRecurrenceGroupId(res.data.recurrenceGroupId));
          }}
        />
      )}
    </div>
  );
}
