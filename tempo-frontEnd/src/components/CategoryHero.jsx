import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';

function FlightPath() {
  return (
    <svg className="hero-flight-path" viewBox="0 0 320 120" fill="none" aria-hidden>
      <path
        d="M20 100 Q 160 10 300 40"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.5"
        strokeDasharray="6 8"
      />
      <path d="M292 34 l8 8 -14 2 6-10z" fill="rgba(255,255,255,0.9)" />
    </svg>
  );
}

export default function CategoryHero({ categories }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!categories.length) return undefined;
    const timer = setInterval(() => {
      setActive((i) => (i + 1) % categories.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [categories.length]);

  const current = categories[active];

  return (
    <section className="category-hero category-hero-with-slider">
      {categories.length > 0 ? (
        categories.map((cat, i) => (
          <div
            key={cat._id}
            className={`category-hero-bg ${i === active ? 'visible' : ''}`}
            style={{ backgroundImage: `url(${assetUrl(cat.mainImage)})` }}
          />
        ))
      ) : (
        <div className="category-hero-bg fallback visible" />
      )}
      <div className="category-hero-overlay" />

      <div className="category-hero-inner">
        <div className="category-hero-content">
          <FlightPath />
          <h1>
            {current?.title || (
              <>
                Travel with strangers.
                <br />
                Make memories.
              </>
            )}
          </h1>
          <p>
            {current?.description || 'Curated group tours across India — fun, social, affordable.'}
          </p>
          <Link
            to={current ? `/categories/${current.slug}` : '/tours'}
            className="btn btn-hero"
          >
            <span>Explore Trips</span>
            <span className="btn-hero-icon">↗</span>
          </Link>
        </div>

        {categories.length > 0 && (
          <div className="category-hero-cards">
            {categories.map((cat, i) => (
              <div key={cat._id} className="hero-cat-card-slot">
                <Link
                  to={`/categories/${cat.slug}`}
                  className={`hero-cat-card ${i === active ? 'active' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <div className="hero-cat-card-head">
                    <span className="hero-cat-card-title">{cat.title}</span>
                    <span className="hero-cat-card-arrow" aria-hidden>↗</span>
                  </div>
                  <div
                    className="hero-cat-card-thumb"
                    style={{ backgroundImage: `url(${assetUrl(cat.mainImage)})` }}
                  />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
