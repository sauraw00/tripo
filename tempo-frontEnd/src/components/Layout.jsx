import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../api/client';
import Footer from './Footer';

export default function Layout() {
  const { settings } = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const wa = settings.whatsapp?.replace(/\D/g, '');
  const headerOverHero = location.pathname === '/';

  const navClass = ({ isActive }) => (isActive ? 'active' : undefined);

  return (
    <div className="site">
      <header className={`site-header glass-nav ${headerOverHero ? 'header-over-hero' : ''}`}>
        <Link to="/" className="logo-link boxy-logo" onClick={() => setMenuOpen(false)}>
          {settings.logo ? (
            <img src={assetUrl(settings.logo)} alt={settings.companyName} className="logo-img" />
          ) : (
            <span className="logo-box">{settings.companyName?.charAt(0) || 'T'}</span>
          )}
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`site-nav glass-pill ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/about" className={navClass} onClick={() => setMenuOpen(false)}>About Us</NavLink>
          <NavLink to="/tours" className={navClass} onClick={() => setMenuOpen(false)}>Upcoming Trips</NavLink>
          <NavLink to="/gallery" className={navClass} onClick={() => setMenuOpen(false)}>Gallery</NavLink>
          <NavLink to="/contact" className={navClass} onClick={() => setMenuOpen(false)}>Contact Us</NavLink>
          {menuOpen && settings.phones?.[0] && (
            <a href={`tel:${settings.phones[0]}`} className="nav-cta-mobile">
              📞 Call {settings.phones[0]}
            </a>
          )}
          {menuOpen && wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="nav-cta-mobile">
              💬 WhatsApp
            </a>
          )}
        </nav>

        <div className="header-actions">
          <Link to="/tours" className="btn btn-nav-cta">
            Find Trips <span>↗</span>
          </Link>
          {settings.phones?.[0] && (
            <a href={`tel:${settings.phones[0]}`} className="icon-btn" aria-label="Call us">📞</a>
          )}
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="icon-btn" aria-label="WhatsApp">💬</a>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
