import { useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';

import { displayPrice, formatTourDate } from '../utils/tour';

export default function FeaturedCarousel({ tours }) {
  const [active, setActive] = useState(0);
  if (!tours.length) return null;

  const prev = () => setActive((i) => (i === 0 ? tours.length - 1 : i - 1));
  const next = () => setActive((i) => (i === tours.length - 1 ? 0 : i + 1));

  const tour = tours[active];

  return (
    <div className="carousel">
      <div className="carousel-track">
        {tours.map((t, i) => {
          const offset = i - active;
          const isCenter = i === active;
          return (
            <Link
              key={t._id}
              to={`/tours/${t.slug}`}
              className={`carousel-card glass-card ${isCenter ? 'active' : ''}`}
              style={{ '--offset': offset }}
              onClick={(e) => {
                if (!isCenter) {
                  e.preventDefault();
                  setActive(i);
                }
              }}
            >
              {t.heroImage ? (
                <img src={assetUrl(t.heroImage)} alt={t.title} className="carousel-img" />
              ) : (
                <div className="carousel-img placeholder" />
              )}
              <div className="carousel-body">
                <p className="carousel-dest">{t.destinations?.slice(0, 2).join(' · ')}</p>
                <h3>{t.title}</h3>
                <p className="carousel-dates">
                  {formatTourDate(t.startDate)} – {formatTourDate(t.endDate)} · {t.days}D/{t.nights}N
                </p>
                <p className="carousel-price">{displayPrice(t)}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="carousel-controls">
        <button type="button" className="carousel-btn" onClick={prev} aria-label="Previous">←</button>
        <Link to={`/tours/${tour.slug}`} className="btn btn-primary carousel-cta">
          View This Tour
        </Link>
        <button type="button" className="carousel-btn" onClick={next} aria-label="Next">→</button>
      </div>
    </div>
  );
}
