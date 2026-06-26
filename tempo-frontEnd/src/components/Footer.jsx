import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../api/client';

export default function Footer() {
  const { settings } = useSettings();
  const wa = settings.whatsapp?.replace(/\D/g, '');

  return (
    <footer className="site-footer glass-bar">
      <div className="footer-grid">
        <div>
          <h3>{settings.companyName}</h3>
          {settings.tagline && <p className="muted">{settings.tagline}</p>}
        </div>

        <div>
          <h4>Contact</h4>
          {settings.phones?.map((phone) => (
            <p key={phone}>
              <a href={`tel:${phone}`}>{phone}</a>
            </p>
          ))}
          {settings.email && (
            <p>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
          )}
          {wa && (
            <p>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                WhatsApp Us
              </a>
            </p>
          )}
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/tours">Upcoming Trips</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/how-to-pay">How to Pay</Link>
        </div>

        {settings.socialLinks?.length > 0 && (
          <div>
            <h4>Follow Us</h4>
            {settings.socialLinks.map((link) => (
              <p key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {link.platform}
                </a>
              </p>
            ))}
          </div>
        )}
      </div>

      {settings.logo && (
        <img src={assetUrl(settings.logo)} alt="" className="footer-logo" />
      )}

      <p className="copyright">
        © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
      </p>
    </footer>
  );
}
