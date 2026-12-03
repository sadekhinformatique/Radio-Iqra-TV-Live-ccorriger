import React, { useEffect, useState } from 'react';
import { station } from '../config/station.config';
import { RadioFact } from '../types';
import { getRadioFacts } from '../services/geminiService';

const Facts: React.FC = () => {
  const [facts, setFacts] = useState<RadioFact[]>(station.facts);

  useEffect(() => {
    if (!station.features.facts) return;
    let alive = true;
    getRadioFacts(station).then((result) => {
      if (alive) setFacts(result);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!station.features.facts) return null;

  return (
    <section className="section" id="a-decouvrir">
      <header className="section-head">
        <p className="eyebrow">À découvrir</p>
        <h2>Le saviez-vous ?</h2>
      </header>

      <div className="cards">
        {facts.map((fact) => (
          <article className="card" key={fact.title}>
            <span className="card-icon">
              <i className="fas fa-star" aria-hidden="true" />
            </span>
            <h3>{fact.title}</h3>
            <p>{fact.content}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Facts;
