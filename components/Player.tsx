import React, { useCallback, useEffect, useRef, useState } from 'react';
import { station } from '../config/station.config';
import Visualizer from './Visualizer';

const STORAGE_KEY = 'radio-volume';

const Player: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(saved) && saved > 0 ? Math.min(saved, 1) : 0.8;
  });
  const [error, setError] = useState<string | null>(null);
  const [corsMode, setCorsMode] = useState(true);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [source, setSource] = useState<MediaElementAudioSourceNode | null>(null);

  const showVisualizer = station.features.visualizer && corsMode;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: station.name,
      artist: station.slogan,
      album: station.frequency,
    });
  }, []);

  const initAudioGraph = useCallback(() => {
    const el = audioRef.current;
    if (!el || !showVisualizer) return null;
    if (audioContext) return audioContext;

    try {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new Ctor();
      const src = ctx.createMediaElementSource(el);
      src.connect(ctx.destination);
      setAudioContext(ctx);
      setSource(src);
      return ctx;
    } catch {
      return null;
    }
  }, [audioContext, showVisualizer]);

  const play = async () => {
    const el = audioRef.current;
    if (!el) return;

    setIsLoading(true);
    setError(null);

    const ctx = initAudioGraph();
    if (ctx && ctx.state === 'suspended') await ctx.resume();

    try {
      el.load();
      await el.play();
      setIsPlaying(true);
    } catch {
      setError("Impossible de démarrer le direct. Vérifiez votre connexion puis réessayez.");
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  const pause = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const toggle = () => (isPlaying ? pause() : play());

  const onAudioError = () => {
    if (corsMode && station.features.visualizer) {
      // Le flux n'autorise pas le partage CORS : on relance sans visualiseur.
      setCorsMode(false);
      setAudioContext(null);
      setSource(null);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(false);
    setIsLoading(false);
    setError('Le flux est momentanément indisponible. Réessayez dans un instant.');
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setVolume(value);
    localStorage.setItem(STORAGE_KEY, String(value));
  };

  const volumeIcon =
    volume === 0 ? 'fa-volume-xmark' : volume < 0.45 ? 'fa-volume-low' : 'fa-volume-high';

  return (
    <div className="player">
      <div className="viz-wrap">
        {isPlaying && showVisualizer ? (
          <Visualizer audioContext={audioContext} source={source} isPlaying={isPlaying} />
        ) : (
          <div className={`viz-idle ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} style={{ animationDelay: `${(i % 7) * 0.12}s` }} />
            ))}
          </div>
        )}
        <span className="viz-tag">
          <i className="fas fa-location-dot" /> {station.location}
        </span>
      </div>

      <div className="player-row">
        <button
          type="button"
          className={`play-btn ${isPlaying ? 'is-playing' : ''}`}
          onClick={toggle}
          disabled={isLoading}
          aria-label={isPlaying ? 'Mettre le direct en pause' : 'Écouter le direct'}
        >
          <i
            className={`fas ${
              isLoading ? 'fa-circle-notch fa-spin' : isPlaying ? 'fa-pause' : 'fa-play'
            }`}
          />
        </button>

        <div className="player-meta">
          <span className={`status ${isPlaying ? 'on' : ''}`}>
            <i className="dot" />
            {isLoading ? 'Connexion au flux…' : isPlaying ? 'En direct' : 'Prêt à écouter'}
          </span>
          <span className="status-sub">
            {isPlaying ? station.frequency : 'Appuyez pour lancer la diffusion'}
          </span>
        </div>
      </div>

      <div className="volume">
        <div className="volume-head">
          <span>Volume</span>
          <span className="volume-value">{Math.round(volume * 100)} %</span>
        </div>
        <div className="volume-row">
          <i className={`fas ${volumeIcon}`} />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={handleVolume}
            aria-label="Volume"
          />
        </div>
      </div>

      {error && (
        <p className="player-error" role="status">
          <i className="fas fa-triangle-exclamation" /> {error}
        </p>
      )}

      <audio
        ref={audioRef}
        crossOrigin={corsMode ? 'anonymous' : undefined}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={onAudioError}
      >
        <source src={station.streamUrl} type={station.streamType} />
        Votre navigateur ne prend pas en charge la lecture audio.
      </audio>
    </div>
  );
};

export default Player;
