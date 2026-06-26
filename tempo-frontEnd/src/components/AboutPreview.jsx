import { Link } from 'react-router-dom';
import { aboutContent } from '../data/content';

export default function AboutPreview() {
  return (
    <section className="section about-preview-section">
      <div className="section-inner about-preview-grid glass-panel">
        <div className="about-preview-image" />
        <div className="about-preview-copy">
          <h2 className="section-title">{aboutContent.headline}</h2>
          <p>{aboutContent.intro}</p>
          <Link to="/about" className="btn btn-secondary">About Us →</Link>
        </div>
      </div>
    </section>
  );
}
