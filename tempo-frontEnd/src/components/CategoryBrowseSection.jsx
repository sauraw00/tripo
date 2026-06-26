import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TourCard from './TourCard';
import { categoryIcon } from '../utils/tour';

export default function CategoryBrowseSection({ tours, categories = [], activeSlug }) {
  const trackRef = useRef(null);
  const navigate = useNavigate();

  const scroll = (dir) => {
    trackRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const trendingCategoryIds = new Set(
    tours.flatMap((t) => (t.mainCategories || []).map((c) => c._id || c))
  );

  return (
    <div className="category-browse-wrap">
      <div className="category-browse-header">
        <h1>Trending Trips</h1>
        <p className="muted">The adventures everyone&apos;s talking about</p>
      </div>

      <div className="category-strip-wrap platform-theme">
        <div className="category-strip">
          <button
            type="button"
            className="category-strip-item"
            onClick={() => navigate('/tours')}
          >
            <span className="strip-icon">🔥</span>
            <span>Explore</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={`category-strip-item ${cat.slug === activeSlug ? 'active' : ''}`}
              onClick={() => navigate(`/categories/${cat.slug}`)}
            >
              <span className="strip-icon">{categoryIcon(cat.title)}</span>
              <span>{cat.title}</span>
              {trendingCategoryIds.has(cat._id) && (
                <span className="strip-trending">Trending</span>
              )}
            </button>
          ))}
        </div>
        <button type="button" className="strip-scroll-btn" onClick={() => scroll(1)} aria-label="Scroll">
          →
        </button>
      </div>

      {tours.length ? (
        <div className="trending-listing-track" ref={trackRef}>
          {tours.map((tour) => (
            <TourCard key={tour._id} tour={tour} variant="listing" />
          ))}
        </div>
      ) : (
        <div className="glass-panel center empty-browse">
          <p>No upcoming tours in this category yet.</p>
          <Link to="/tours" className="btn btn-primary">Browse all trips</Link>
        </div>
      )}

      {tours.length > 0 && (
        <div className="carousel-controls light">
          <button type="button" className="carousel-btn" onClick={() => scroll(-1)} aria-label="Previous">←</button>
          <button type="button" className="carousel-btn primary" onClick={() => scroll(1)} aria-label="Next">→</button>
        </div>
      )}
    </div>
  );
}
