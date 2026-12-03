import React from 'react';
import { station } from '../config/station.config';

const Schedule: React.FC = () => {
  if (!station.features.schedule || station.schedule.length === 0) return null;

  return (
    <section className="section" id="programmes">
      <header className="section-head">
        <p className="eyebrow">Programmes</p>
        <h2>La grille de la semaine</h2>
      </header>

      <ul className="schedule">
        {station.schedule.map((item, index) => (
          <li key={`${item.time}-${index}`}>
            <span className="schedule-time">{item.time}</span>
            <div className="schedule-body">
              <strong>{item.title}</strong>
              <span>{[item.day, item.host].filter(Boolean).join(' · ')}</span>
            </div>
            <i className="fas fa-chevron-right schedule-arrow" aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Schedule;
