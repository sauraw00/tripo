import { Link } from 'react-router-dom';
import { categoryIcon } from '../utils/tour';

const defaultItems = [
  { icon: '🏔️', title: 'Adventure Getaways', slug: '' },
  { icon: '🏖️', title: 'Beach Escapes', slug: '' },
  { icon: '🌆', title: 'City Breaks', slug: '' },
];

export default function InfoSection({ categories = [] }) {
  const cards = categories.length >= 3
    ? categories.slice(0, 3).map((c) => ({
        icon: categoryIcon(c.title),
        title: c.title,
        slug: c.slug,
      }))
    : defaultItems;

  return (
    <section className="info-section-block" aria-label="Trip types">
      <div className="info-glass-panel">
        <div className="info-copy">
          <h2>What type of trip are you looking for?</h2>
          <p>
            From weekend escapes to week-long adventures — pick a vibe and find your crew.
            Every trip is curated for young travellers who want stories, not just sightseeing.
          </p>
        </div>
        <div className="info-cards">
          {cards.map((item) => (
            <Link
              key={item.title}
              to={item.slug ? `/categories/${item.slug}` : '/tours'}
              className="info-glass-card"
            >
              <span className="info-card-label">{item.title}</span>
              <span className="info-card-icon" aria-hidden>{item.icon}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
