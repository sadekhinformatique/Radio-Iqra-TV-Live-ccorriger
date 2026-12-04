import React from 'react';
import { station } from '../config/station.config';

const whatsappUrl = (value: string) =>
  value.startsWith('http') ? value : `https://wa.me/${value.replace(/[^\d]/g, '')}`;

const Footer: React.FC = () => {
  const { contact, socials, features } = station;
  const hasSocials = features.socials && socials.length > 0;

  return (
    <footer className="footer">
      {hasSocials && (
        <div className="socials">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              title={social.label}
              aria-label={social.label}
            >
              <i className={social.icon} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}

      <div className="contact">
        {contact.email && (
          <a href={`mailto:${contact.email}`}>
            <i className="fas fa-envelope" /> {contact.email}
          </a>
        )}
        {contact.phone && (
          <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>
            <i className="fas fa-phone" /> {contact.phone}
          </a>
        )}
        {contact.whatsapp && (
          <a href={whatsappUrl(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
            <i className="fab fa-whatsapp" /> WhatsApp
          </a>
        )}
        {contact.address && (
          <span>
            <i className="fas fa-location-dot" /> {contact.address}
          </span>
        )}
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {station.name}
        </p>
        <p className="footer-note">{station.footerNote}</p>
      </div>
    </footer>
  );
};

export default Footer;
