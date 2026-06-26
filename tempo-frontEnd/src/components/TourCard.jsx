import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { displayPriceFull, formatDuration, getMinPrice } from '../utils/tour';

export default function TourCard({ tour, variant = 'overlay', className = '' }) {
  const { settings } = useSettings();
  const phone = settings.phones?.[0];

  if (variant === 'listing') {
    const destChips = (tour.destinations || []).slice(0, 3);

    return (
      <article className={`tour-listing-card ${className}`.trim()}>
        <Link to={`/tours/${tour.slug}`} className="tour-listing-media">
          {tour.heroImage ? (
            <img src={assetUrl(tour.heroImage)} alt={tour.title} />
          ) : (
            <div className="tour-card-placeholder" />
          )}
          {tour.isTrending && <span className="trending-badge">Trending</span>}
        </Link>

        <div className="tour-listing-body">
          <div className="tour-listing-meta-row">
            <span className="tour-listing-duration">{formatDuration(tour)}</span>
          </div>

          <Link to={`/tours/${tour.slug}`}>
            <h3 className="tour-listing-title">{tour.title}</h3>
          </Link>

          {destChips.length > 0 && (
            <div className="tour-listing-chips">
              {destChips.map((d) => (
                <span key={d} className="dest-chip">{d}</span>
              ))}
              {(tour.destinations?.length || 0) > 3 && (
                <span className="dest-chip muted">+{tour.destinations.length - 3}</span>
              )}
            </div>
          )}

          <div className="tour-listing-price-row">
            <strong className="tour-listing-price">{displayPriceFull(tour)}</strong>
            {tour.pricingType === 'category' && getMinPrice(tour) > 0 && (
              <span className="price-note">Best category price</span>
            )}
          </div>

          <div className="tour-listing-actions">
            {phone && (
              <a href={`tel:${phone}`} className="btn-icon-outline" aria-label="Call us">📞</a>
            )}
            <Link to={`/tours/${tour.slug}`} className="btn btn-primary btn-callback">
              Request Callback
            </Link>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'destination') {
    return (
      <Link to={`/categories/${tour.slug}`} className={`dest-card dest-card-lg ${className}`.trim()}>
        <div
          className="dest-card-bg"
          style={{ backgroundImage: `url(${assetUrl(tour.mainImage)})` }}
        />
        <div className="dest-card-overlay" />
        <div className="dest-card-bottom">
          <h3>{tour.title}</h3>
          <p>Explore trips</p>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/tours/${tour.slug}`} className={`tour-card glass-card ${className}`.trim()}>
      <div className="tour-card-media">
        {tour.heroImage ? (
          <img src={assetUrl(tour.heroImage)} alt={tour.title} />
        ) : (
          <div className="tour-card-placeholder" />
        )}
        <div className="tour-card-overlay" />
        <div className="tour-card-body">
          <p className="tour-card-dest">{tour.destinations?.slice(0, 2).join(' · ')}</p>
          <h3>{tour.title}</h3>
          <p className="tour-card-meta">{formatDuration(tour)}</p>
          <p className="tour-card-price">{displayPriceFull(tour)}</p>
        </div>
      </div>
    </Link>
  );
}
