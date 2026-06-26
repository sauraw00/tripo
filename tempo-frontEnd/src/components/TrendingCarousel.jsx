import { useState } from 'react';
import TourCard from './TourCard';

export default function TrendingCarousel({ tours }) {
  const [active, setActive] = useState(0);
  if (!tours.length) return null;

  const prev = () => setActive((i) => (i === 0 ? tours.length - 1 : i - 1));
  const next = () => setActive((i) => (i === tours.length - 1 ? 0 : i + 1));

  return (
    <div className="trending-carousel">
      <div className="trending-track">
        {tours.map((tour, i) => (
          <div
            key={tour._id}
            className={`trending-slide ${i === active ? 'active' : ''}`}
            style={{ '--offset': i - active }}
            onClick={() => setActive(i)}
          >
            <TourCard tour={tour} />
          </div>
        ))}
      </div>
      <div className="carousel-controls">
        <button type="button" className="carousel-btn" onClick={prev} aria-label="Previous">←</button>
        <button type="button" className="carousel-btn primary" onClick={next} aria-label="Next">→</button>
      </div>
    </div>
  );
}
