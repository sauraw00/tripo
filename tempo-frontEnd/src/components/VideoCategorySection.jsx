import { Link } from 'react-router-dom';
import { assetUrl } from '../api/client';
import { useSettings } from '../context/SettingsContext';

export default function VideoCategorySection({ categories }) {
  const { settings } = useSettings();
  const videoSrc = settings.heroBackgroundVideo || categories.find((c) => c.videos?.[0])?.videos?.[0];

  return (
    <section className="section video-category-section">
      <div className="section-inner video-category-grid">
        {videoSrc && (
          <div className="video-wrap glass-panel">
            <video src={assetUrl(videoSrc)} controls playsInline className="section-video" />
          </div>
        )}
        <div className="video-category-cards">
          {categories.slice(0, 4).map((cat) => (
            <Link key={cat._id} to={`/categories/${cat.slug}`} className="video-cat-card glass-card">
              <div
                className="video-cat-img"
                style={{ backgroundImage: `url(${assetUrl(cat.mainImage)})` }}
              />
              <div className="video-cat-body">
                <h3>{cat.title}</h3>
                <span>↗</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
