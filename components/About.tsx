import React from 'react';
import { station } from '../config/station.config';

const About: React.FC = () => {
  if (!station.features.about) return null;

  return (
    <section className="section" id="a-propos">
      <div className="about">
        <div className="about-text">
          <p className="eyebrow">À propos</p>
          <h2>{station.about.title}</h2>
          <p>{station.about.text}</p>
        </div>

        <ul className="highlights">
          {station.about.highlights.map((item) => (
            <li key={item.title}>
              <span className="highlight-icon">
                <i className={item.icon} aria-hidden="true" />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default About;
