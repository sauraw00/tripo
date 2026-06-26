import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl, mainCategoriesApi } from '../api/client';

export default function MainCategoryList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    mainCategoriesApi
      .list()
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this main category?')) return;
    try {
      await mainCategoriesApi.delete(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p className="muted">Loading categories...</p>;

  return (
    <div className="page">
      <header className="page-header row-header">
        <div>
          <h2>Main Categories</h2>
          <p>Trip types and destinations shown on the home hero and category pages.</p>
        </div>
        <Link to="/main-categories/new" className="btn btn-primary">Add Category</Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c._id}>
                <td>
                  <div className="tour-title-cell">
                    {c.mainImage && (
                      <img src={assetUrl(c.mainImage)} alt="" className="thumb-sm" />
                    )}
                    <div>
                      <strong>{c.title}</strong>
                      <span className="muted small slug-line">{c.slug}</span>
                    </div>
                  </div>
                </td>
                <td>{c.order}</td>
                <td>
                  <span className={`badge ${c.isActive ? 'badge-success' : 'badge-muted'}`}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="actions-cell">
                  <Link to={`/main-categories/${c._id}/edit`} className="btn btn-ghost btn-sm">Edit</Link>
                  <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => handleDelete(c._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={4} className="muted">No main categories yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
