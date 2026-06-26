import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mainCategoriesApi, toursApi } from '../api/client';
import { usePageTitle } from '../hooks/usePageTitle';
import TourCard from '../components/TourCard';

export default function Tours() {
  usePageTitle('Upcoming Trips');

  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [mainCategory, setMainCategory] = useState('');

  const load = async (params = {}) => {
    setLoading(true);
    try {
      const res = await toursApi.list({ status: 'upcoming', ...params });
      setTours(res.data);
    } catch {
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    mainCategoriesApi.list().then((res) => setCategories(res.data)).catch(() => {});
    load();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    const params = { status: 'upcoming' };
    if (destination) params.destination = destination;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (mainCategory) params.mainCategory = mainCategory;
    load(params);
  };

  const handleClear = () => {
    setDestination('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setMainCategory('');
    load({ status: 'upcoming' });
  };

  return (
    <div className="tours-page">
      <section className="page-hero-banner">
        <div className="category-hero-overlay" />
        <div className="page-container">
          <h1>Upcoming Trips</h1>
          <p className="muted">Find your next group adventure across India</p>
        </div>
      </section>

      <div className="page-container wide">
        <div className="glass-panel filter-bar">
          <form onSubmit={handleFilter} className="filter-form">
            <select value={mainCategory} onChange={(e) => setMainCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.title}</option>
              ))}
            </select>
            <input
              placeholder="Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            <input type="number" placeholder="Min ₹" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            <input type="number" placeholder="Max ₹" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            <button type="submit" className="btn btn-primary">Filter</button>
            <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear</button>
          </form>

          {categories.length > 0 && (
            <div className="category-pills">
              {categories.map((c) => (
                <Link key={c._id} to={`/categories/${c.slug}`} className="category-pill">
                  {c.title}
                </Link>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <p className="muted center">Loading tours...</p>
        ) : tours.length === 0 ? (
          <div className="empty-state glass-panel center-content">
            <p className="lead">No tours match your filters.</p>
            <button type="button" className="btn btn-primary" onClick={handleClear}>Show all tours</button>
          </div>
        ) : (
          <div className="tour-card-grid tour-listing-grid">
            {tours.map((tour) => (
              <TourCard key={tour._id} tour={tour} variant="listing" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
