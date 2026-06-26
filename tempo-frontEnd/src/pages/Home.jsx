import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contentApi, mainCategoriesApi, toursApi } from '../api/client';
import { usePageTitle } from '../hooks/usePageTitle';
import { testimonials as fallbackTestimonials, faqs as fallbackFaqs } from '../data/content';
import CategoryHero from '../components/CategoryHero';
import InfoSection from '../components/InfoSection';
import FeaturedCarousel from '../components/FeaturedCarousel';
import MainCategoryShowcase, { buildCategoryPriceMap } from '../components/MainCategoryShowcase';
import AboutPreview from '../components/AboutPreview';
import FaqAccordion from '../components/FaqAccordion';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categoryPrices, setCategoryPrices] = useState({});
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);
  const [faqs, setFaqs] = useState(fallbackFaqs);

  usePageTitle();

  useEffect(() => {
    mainCategoriesApi.list().then((res) => setCategories(res.data)).catch(() => {});
    toursApi.list({ trending: 'true', limit: '8' }).then((res) => setTrending(res.data)).catch(() => {});
    toursApi
      .list({ status: 'upcoming', limit: '50' })
      .then((res) => setCategoryPrices(buildCategoryPriceMap(res.data)))
      .catch(() => {});
    contentApi.listTestimonials().then((res) => {
      if (res.data?.length) setTestimonials(res.data);
    }).catch(() => {});
    contentApi.listFaqs().then((res) => {
      if (res.data?.length) setFaqs(res.data);
    }).catch(() => {});
  }, []);

  return (
    <div className="home-page">
      <CategoryHero categories={categories} />

      <InfoSection categories={categories} />

      <MainCategoryShowcase categories={categories} tourPrices={categoryPrices} />

      {trending.length > 0 && (
        <section className="section home-tour-carousel light-section">
          <div className="section-inner">
            <h2 className="section-title dark-text">Trending Trips</h2>
            <p className="section-sub dark-muted">Hand-picked adventures leaving soon</p>
            <FeaturedCarousel tours={trending} />
          </div>
        </section>
      )}

      <AboutPreview />

      <section className="section testimonials-section">
        <div className="section-inner">
          <h2 className="section-title">What Travellers Say</h2>
          <div className="testimonials-grid">
            {testimonials.map((t) => (
              <blockquote key={t._id || t.name} className="testimonial-card glass-card">
                <div className="stars">{'★'.repeat(t.rating)}</div>
                <p>&ldquo;{t.text}&rdquo;</p>
                <footer>
                  <strong>{t.name}</strong>
                  <span className="muted">{t.trip}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="section-inner narrow">
          <h2 className="section-title">FAQ</h2>
          <p className="section-sub">Everything you need to know before you go</p>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <section className="section cta-section">
        <div className="cta-banner glass-bar">
          <h2>Ready for your next adventure?</h2>
          <p>Browse upcoming tours or drop us a message — we reply fast on WhatsApp.</p>
          <div className="cta-buttons">
            <Link to="/tours" className="btn btn-primary">Browse Tours →</Link>
            <Link to="/contact" className="btn btn-secondary">Contact Us →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
