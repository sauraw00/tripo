import { useEffect, useState } from 'react';
import { assetUrl, mainCategoriesApi } from '../api/client';
import { usePageTitle } from '../hooks/usePageTitle';

export default function Gallery() {
  const [images, setImages] = useState([]);
  usePageTitle('Gallery');

  useEffect(() => {
    mainCategoriesApi
      .list()
      .then((res) => {
        const imgs = [];
        for (const cat of res.data) {
          if (cat.mainImage) imgs.push({ src: cat.mainImage, label: cat.title });
          for (const img of cat.subImages || []) {
            imgs.push({ src: img, label: cat.title });
          }
        }
        setImages(imgs);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="page-container">
      <header className="page-header-block">
        <h1>Gallery</h1>
        <p className="muted">Moments from our trips and destinations.</p>
      </header>
      {images.length ? (
        <div className="gallery-masonry">
          {images.map((item, i) => (
            <figure key={`${item.src}-${i}`} className="gallery-item glass-card">
              <img src={assetUrl(item.src)} alt={item.label} />
              <figcaption>{item.label}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="glass-panel center">
          <p>Gallery images will appear once main categories are added in admin.</p>
        </div>
      )}
    </div>
  );
}
