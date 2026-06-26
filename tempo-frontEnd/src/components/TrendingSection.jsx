import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TourCard from './TourCard';
import { categoryIcon } from '../utils/tour';

export default function TrendingSection({ tours, categories = [] }) {
  const trackRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTours = useMemo(() => {
    if (activeCategory === 'all') return tours;
    return tours.filter((t) =>
      (t.mainCategories || []).some((c) => (c._id || c) === activeCategory)
    );
  }, [tours, activeCategory]);

  const scroll = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  if (!tours.length) return null;

  const trendingCategoryIds = new Set(
    tours.flatMap((t) => (t.mainCategories || []).map((c) => c._id || c))
  );

  return (
    <div className="trending-section-wrap">
      <div className="category-strip-wrap">
        <div className="category-strip">
          <button
            type="button"
            className={`category-strip-item ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            <span className="strip-icon">🔥</span>
            <span>Explore</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={`category-strip-item ${activeCategory === cat._id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat._id)}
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

      <div className="trending-listing-track" ref={trackRef}>
        {(filteredTours.length ? filteredTours : tours).map((tour) => (
          <TourCard key={tour._id} tour={tour} variant="listing" />
        ))}
      </div>

      {filteredTours.length === 0 && (
        <p className="muted center">
          No trending tours in this category.{' '}
          <Link to="/tours">Browse all trips</Link>
        </p>
      )}

      <div className="carousel-controls light">
        <button type="button" className="carousel-btn" onClick={() => scroll(-1)} aria-label="Previous">←</button>
        <button type="button" className="carousel-btn primary" onClick={() => scroll(1)} aria-label="Next">→</button>
      </div>
    </div>
  );
}
