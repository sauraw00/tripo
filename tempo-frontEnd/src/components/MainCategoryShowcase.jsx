import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { getMinPrice } from '../utils/tour';

function formatStartingPrice(min) {
  if (!min) return 'On request';
  return `Rs. ${min.toLocaleString('en-IN')}/-`;
}

export default function MainCategoryShowcase({ categories, tourPrices = {} }) {
  const trackRef = useRef(null);
  const { settings } = useSettings();

  if (!categories.length) return null;

  const heroBg = categories[0]?.mainImage;
  const videoSrc =
    settings.heroBackgroundVideo
    || categories.find((c) => c.videos?.[0])?.videos?.[0];

  const scroll = (dir) => {
    trackRef.current?.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  return (
    <section className="india-showcase">
      <div className="india-showcase-wrap">
        <div className="india-showcase-media">
          {videoSrc ? (
            <video
              className="india-showcase-video"
              src={assetUrl(videoSrc)}
              autoPlay
              muted
              loop
              playsInline
              poster={heroBg ? assetUrl(heroBg) : undefined}
            />
          ) : (
            <div
              className="india-showcase-fallback"
              style={heroBg ? { backgroundImage: `url(${assetUrl(heroBg)})` } : undefined}
            />
          )}
          <div className="india-showcase-hero-overlay" />
          <div className="india-showcase-hero-content">
            <h2>India Trips</h2>
            <p>A Journey Through Time, Colour And Culture</p>
            <Link to={`/categories/${categories[0].slug}`} className="btn btn-explore">
              Explore
            </Link>
          </div>
        </div>

        <div className="india-cards-stage">
          <button
            type="button"
            className="india-scroll-btn india-scroll-left"
            onClick={() => scroll(-1)}
            aria-label="Previous"
          >
            ‹
          </button>

          <div className="india-cards-track" ref={trackRef}>
            {categories.map((cat) => {
              const min = tourPrices[cat._id];
              return (
                <Link
                  key={cat._id}
                  to={`/categories/${cat.slug}`}
                  className="india-glass-card"
                >
                  <div
                    className="india-glass-card-bg"
                    style={{ backgroundImage: `url(${assetUrl(cat.mainImage)})` }}
                  />
                  <div className="india-glass-card-shade" />
                  <div className="india-glass-card-footer">
                    <h3>{cat.title}</h3>
                    <p>Starting Price {formatStartingPrice(min)}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            className="india-scroll-btn india-scroll-right"
            onClick={() => scroll(1)}
            aria-label="Next"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}

/** Build map of categoryId -> min tour price from tour list */
export function buildCategoryPriceMap(tours) {
  const map = {};
  for (const tour of tours) {
    const price = getMinPrice(tour);
    if (!price) continue;
    for (const cat of tour.mainCategories || []) {
      const id = cat._id || cat;
      if (!map[id] || price < map[id]) map[id] = price;
    }
  }
  return map;
}
