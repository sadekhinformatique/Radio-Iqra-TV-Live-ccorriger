import React, { useEffect } from 'react';
import { station } from './config/station.config';
import Logo from './components/Logo';
import Player from './components/Player';
import Schedule from './components/Schedule';
import About from './components/About';
import Facts from './components/Facts';
import Footer from './components/Footer';

const App: React.FC = () => {
  useEffect(() => {
    document.title = station.seo.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', station.seo.description);
    document.documentElement.style.setProperty('--brand', station.theme.primary);
    document.documentElement.style.setProperty('--accent', station.theme.accent);
  }, []);

  return (
    <div className="app">
      <div className="ambience" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <Logo size={42} />
          <div className="brand-text">
            <strong>{station.name}</strong>
            <span>{station.location}</span>
          </div>
        </div>
        <span className="live-badge">
          <i className="dot" aria-hidden="true" /> En direct
        </span>
      </header>

      <main className="shell">
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-media">
            <Logo size={116} />
          </div>

          <span className="chip">
            <i className="fas fa-signal" aria-hidden="true" /> {station.frequency}
          </span>

          <h1 className="station-name">{station.name}</h1>
          <p className="slogan">« {station.slogan} »</p>
          <p className="description">{station.description}</p>

          <Player />
        </section>

        <Schedule />
        <About />
        <Facts />
      </main>

      <Footer />
    </div>
  );
};

export default App;
