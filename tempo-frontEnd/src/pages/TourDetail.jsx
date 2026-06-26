import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { assetUrl, toursApi } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { usePageTitle } from '../hooks/usePageTitle';
import BookingForm from '../components/BookingForm';
import { displayPrice } from '../utils/tour';

const TABS = [
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'includes', label: 'Includes' },
  { id: 'bring', label: 'To Bring With You' },
];

export default function TourDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('itinerary');

  useEffect(() => {
    toursApi
      .getBySlug(slug)
      .then((res) => {
        setTour(res.data);
        document.title = `${res.data.title} — ${settings.companyName || 'Tempo Travel'}`;
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug, settings.companyName]);

  if (loading) return <p className="muted center page-container">Loading tour...</p>;
  if (error || !tour) {
    return (
      <div className="page-container">
        <div className="glass-panel">
          <h1>Tour not found</h1>
          <Link to="/tours" className="btn btn-primary">Back to tours</Link>
        </div>
      </div>
    );
  }

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const wa = settings.whatsapp?.replace(/\D/g, '');
  const heroBg = tour.heroImage || tour.gallery?.[0];

  return (
    <div className="tour-detail-v2">
      <section
        className="tour-detail-hero"
        style={heroBg ? { backgroundImage: `url(${assetUrl(heroBg)})` } : undefined}
      >
        {tour.video && (
          <video className="tour-detail-hero-video" src={assetUrl(tour.video)} autoPlay muted loop playsInline />
        )}
        <div className="tour-detail-hero-overlay" />
        <div className="tour-detail-hero-center">
          <p className="tour-detail-eyebrow">{tour.destinations?.join(' · ')}</p>
          <h1>{tour.title}</h1>

          <div className="tour-detail-hero-panels">
            <div className="hero-panel glass-card">
              <span className="panel-label">Duration</span>
              <strong>{tour.days} Days / {tour.nights} Nights</strong>
            </div>
            <div className="hero-panel glass-card price-panel">
              <span className="panel-label">Starting from</span>
              <strong>{displayPrice(tour)}</strong>
            </div>
            <div className="hero-panel glass-card">
              <span className="panel-label">Dates</span>
              <strong>{formatDate(tour.startDate)} – {formatDate(tour.endDate)}</strong>
            </div>
          </div>

          {tour.inclusions?.length > 0 && (
            <div className="tour-includes-strip">
              {tour.inclusions.slice(0, 6).map((item) => (
                <span key={item} className="include-chip glass-card">{item}</span>
              ))}
            </div>
          )}
        </div>
      </section>

      {tour.description && (
        <section className="section tour-description-section">
          <div className="section-inner narrow">
            <p className="tour-description">{tour.description}</p>
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-inner tour-detail-actions">
          <div className="tour-detail-meta glass-panel">
            <h3>Price & Dates</h3>
            <p className="price-big">{displayPrice(tour)} <span>per person</span></p>
            <p>{formatDate(tour.startDate)} – {formatDate(tour.endDate)}</p>
            <p>{tour.days} days · {tour.nights} nights</p>
          </div>
          <div className="tour-detail-contact glass-panel">
            <h3>Contact Us</h3>
            <p>Ready to join? Call or WhatsApp us, or submit the booking form below.</p>
            <div className="cta-stack">
              {settings.phones?.[0] && (
                <a href={`tel:${settings.phones[0]}`} className="btn btn-primary">Call Us →</a>
              )}
              {wa && (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  WhatsApp →
                </a>
              )}
              <Link to="/contact" className="btn btn-secondary">Contact Form →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner">
          <div className="tour-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={tab === t.id ? 'active' : ''}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="glass-panel tour-tab-panel">
            {tab === 'itinerary' && (
              <div className="timeline">
                {(tour.itinerary || []).map((item, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-marker">{item.day}</div>
                    <div className="timeline-content">
                      <h3>{item.title}{item.time ? ` · ${item.time}` : ''}</h3>
                      {item.description && <p>{item.description}</p>}
                    </div>
                  </div>
                ))}
                {!tour.itinerary?.length && <p className="muted">Itinerary coming soon.</p>}
              </div>
            )}
            {tab === 'includes' && (
              <div className="detail-columns">
                <div>
                  <h3>Inclusions</h3>
                  <ul>{(tour.inclusions || []).map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                <div>
                  <h3>Exclusions</h3>
                  <ul>{(tour.exclusions || []).map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </div>
            )}
            {tab === 'bring' && (
              <ul>
                {(tour.thingsToCarry || []).map((item) => <li key={item}>{item}</li>)}
                {!tour.thingsToCarry?.length && <p className="muted">Packing list coming soon.</p>}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-inner narrow">
          <div className="glass-panel">
            <h2>Book This Trip</h2>
            <BookingForm tour={tour} />
          </div>
        </div>
      </section>
    </div>
  );
}
