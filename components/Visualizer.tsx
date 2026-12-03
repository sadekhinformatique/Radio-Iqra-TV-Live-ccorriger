import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  audioContext: AudioContext | null;
  source: MediaElementAudioSourceNode | null;
  isPlaying: boolean;
}

const readColor = (el: Element, name: string, fallback: string) => {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  return value || fallback;
};

const Visualizer: React.FC<VisualizerProps> = ({ audioContext, source, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationIdRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    if (!audioContext || !source || !canvasRef.current) return;

    if (!analyserRef.current) {
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const primary = readColor(canvas, '--brand', '#6366f1');
    const accent = readColor(canvas, '--accent', '#22d3ee');

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
      gradient.addColorStop(0, primary);
      gradient.addColorStop(1, accent);
      ctx.fillStyle = gradient;

      const barWidth = (canvas.width / bufferLength) * 2.2;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = Math.max((dataArray[i] / 255) * canvas.height, 2);
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2;
      }
    };

    if (isPlaying) {
      draw();
    } else if (animationIdRef.current !== null) {
      cancelAnimationFrame(animationIdRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => {
      if (animationIdRef.current !== null) cancelAnimationFrame(animationIdRef.current);
    };
  }, [audioContext, source, isPlaying]);

  return <canvas ref={canvasRef} className="viz" width={720} height={140} aria-hidden="true" />;
};

export default Visualizer;
