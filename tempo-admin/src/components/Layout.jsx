import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">T</span>
          <div>
            <h1>Tempo</h1>
            <p>Admin Panel</p>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/tours">Tours</NavLink>
          <NavLink to="/main-categories">Main Categories</NavLink>
          <NavLink to="/content">Content</NavLink>
          <NavLink to="/leads">Leads</NavLink>
          <NavLink to="/bookings">Bookings</NavLink>
          <NavLink to="/contacts">Contacts</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          <NavLink to="/sessions">Sessions</NavLink>
        </nav>

        <div className="sidebar-footer">
          <p className="admin-email">{admin?.email}</p>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
