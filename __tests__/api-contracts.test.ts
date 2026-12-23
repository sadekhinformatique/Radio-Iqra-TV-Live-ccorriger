import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  displayTitle,
  NowPlayingResponseSchema,
  OnDemandResponseSchema,
  resolveApiUrl,
} from '@/api/contracts';

function readEvidence(name: string): unknown {
  const file = path.resolve(__dirname, '..', 'docs', 'evidence', name);
  return JSON.parse(readFileSync(file, 'utf8')) as unknown;
}

describe('contrats API — revalidation sur les preuves réelles (station 524)', () => {
  it('valide la réponse réelle /api/nowplaying/524', () => {
    const parsed = NowPlayingResponseSchema.parse(readEvidence('nowplaying-524.json'));
    expect(parsed.station.id).toBe(524);
    expect(parsed.station.name).toBe('RADIO IQRA BF');
    expect(parsed.station.shortcode).toBe('radio_iqra_bf');
    expect(parsed.station.hls_is_default).toBe(true);
    expect(parsed.station.hls_url).toBe(
      'https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8',
    );
    expect(parsed.station.listen_url).toBe('https://a10.asurahosting.com:8170/radio.mp3');
  });

  it('valide la réponse réelle /api/ondemand/524 (10 éléments, sans champ inventé)', () => {
    const parsed = OnDemandResponseSchema.parse(readEvidence('ondemand-524.json'));
    expect(parsed).toHaveLength(10);
    for (const item of parsed) {
      expect(item.track_id.length).toBeGreaterThan(0);
      expect(item.download_url.startsWith('/api/station/524/ondemand/download/')).toBe(true);
      expect(item).not.toHaveProperty('duration');
      expect(item).not.toHaveProperty('date');
    }
  });

  it('normalise le titre affichable et résout les URLs relatives en HTTPS', () => {
    const onDemand = OnDemandResponseSchema.parse(readEvidence('ondemand-524.json'));
    const first = onDemand[0];
    expect(first).toBeDefined();
    if (!first) return;
    const title = displayTitle(first.media);
    expect(title.length).toBeGreaterThan(0);
    expect(title).toBe(title.trim());

    expect(
      resolveApiUrl(first.download_url, 'https://a10.asurahosting.com'),
    ).toBe(`https://a10.asurahosting.com${first.download_url}`);
    expect(resolveApiUrl('', 'https://a10.asurahosting.com')).toBeNull();
    expect(resolveApiUrl('javascript:alert(1)', 'https://a10.asurahosting.com')).toBeNull();
  });

  it('rejette un payload incomplet sans tolérance silencieuse', () => {
    const raw = readEvidence('nowplaying-524.json') as Record<string, unknown>;
    const incomplete: Record<string, unknown> = { ...raw };
    delete incomplete.station;
    const result = NowPlayingResponseSchema.safeParse(incomplete);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'station')).toBe(true);
    }
  });

  it('rejette un élément on-demand sans download_url ni media', () => {
    const result = OnDemandResponseSchema.safeParse([{ track_id: '123' }]);
    expect(result.success).toBe(false);
  });
});
