import React from 'react';
import { station } from '../config/station.config';

interface LogoProps {
  size?: number;
}

/** Affiche le logo du client, ou un monogramme si `logo` est vide. */
const Logo: React.FC<LogoProps> = ({ size = 96 }) => {
  if (station.logo) {
    return (
      <img
        className="logo"
        src={station.logo}
        alt={station.name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className="logo fallback"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-label={station.name}
    >
      {station.shortName}
    </span>
  );
};

export default Logo;
