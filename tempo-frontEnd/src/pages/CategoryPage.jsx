import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { mainCategoriesApi } from '../api/client';
import { usePageTitle } from '../hooks/usePageTitle';
import CategoryBrowseSection from '../components/CategoryBrowseSection';

export default function CategoryPage() {
  const { slug } = useParams();
  const [allCategories, setAllCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageTitle(category?.title);

  useEffect(() => {
    mainCategoriesApi.list().then((res) => setAllCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    mainCategoriesApi
      .getBySlug(slug)
      .then((res) => {
        setCategory(res.data);
        setTours(res.data.tours || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p className="muted center page-container">Loading...</p>;
  if (error || !category) {
    return (
      <div className="page-container">
        <div className="glass-panel">
          <h1>Category not found</h1>
          <Link to="/" className="btn btn-primary">Back home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="category-browse-page light-section">
      <CategoryBrowseSection
        tours={tours}
        categories={allCategories}
        activeSlug={slug}
      />
    </div>
  );
}
