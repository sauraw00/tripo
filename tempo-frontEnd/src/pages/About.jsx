import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { aboutContent } from '../data/content';

export default function About() {
  const { settings } = useSettings();
  usePageTitle('About Us');

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="hero-overlay" />
        <div className="about-hero-content">
          <h1>About {settings.companyName}</h1>
          <p>{aboutContent.mission}</p>
        </div>
      </section>

      <div className="page-container wide">
        <section className="glass-panel about-block">
          <h2>Our Story</h2>
          {aboutContent.story.map((para) => (
            <p key={para.slice(0, 30)} className="about-text">{para}</p>
          ))}
        </section>

        <section className="about-values">
          <h2 className="section-title">What We Stand For</h2>
          <div className="why-grid">
            {aboutContent.values.map((v) => (
              <div key={v.title} className="why-card glass-card">
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-panel about-block cta-inline">
          <h2>Join a trip</h2>
          <p className="muted">No account needed — just pick a tour, show interest, and we handle the rest.</p>
          <Link to="/tours" className="btn btn-primary">See Upcoming Tours →</Link>
        </section>
      </div>
    </div>
  );
}
