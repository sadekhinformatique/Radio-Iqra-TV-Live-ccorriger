import { describe, expect, it } from '@jest/globals';

import {
  activeStation,
  isAllowedMediaUrl,
  nowPlayingEndpoint,
  onDemandEndpoint,
  radioIqraBf,
} from '../config/stations';
import { resolveOnDemandUrl } from '@/api/tracks';

describe('configuration station (valeurs réelles, aucun secret)', () => {
  it('épingle la station 524 RADIO IQRA BF et ses endpoints', () => {
    expect(radioIqraBf.apiStationId).toBe(524);
    expect(radioIqraBf.name).toBe('RADIO IQRA BF');
    expect(radioIqraBf.shortcode).toBe('radio_iqra_bf');
    expect(nowPlayingEndpoint()).toBe('https://a10.asurahosting.com/api/nowplaying/524');
    expect(onDemandEndpoint()).toBe('https://a10.asurahosting.com/api/station/524/ondemand');
    expect(activeStation).toBe(radioIqraBf);
  });

  it('expose HLS prioritaire et MP3 de secours en HTTPS uniquement', () => {
    expect(radioIqraBf.streams.preferred).toBe('hls');
    expect(radioIqraBf.streams.fallback).toBe('mp3');
    expect(radioIqraBf.streams.hls).toBe(
      'https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8',
    );
    expect(radioIqraBf.streams.mp3).toBe('https://a10.asurahosting.com:8170/radio.mp3');
    for (const url of [radioIqraBf.streams.hls, radioIqraBf.streams.mp3]) {
      expect(url.startsWith('https://')).toBe(true);
    }
  });

  it('expose la page publique réelle et masque les éléments client non fournis', () => {
    expect(radioIqraBf.websiteUrl).toBe('https://a10.asurahosting.com/public/radio_iqra_bf');
    expect(radioIqraBf.assets.logoLight).toBeNull();
    expect(radioIqraBf.assets.logoDark).toBeNull();
    expect(radioIqraBf.contact).toEqual({ email: null, phone: null, address: null });
    expect(radioIqraBf.privacyPolicyUrl).toBeNull();
    expect(radioIqraBf.prayer.timezone).toBe('Africa/Ouagadougou');
  });

  it('n’accepte que les URLs HTTPS des hôtes de la station pour les médias', () => {
    expect(isAllowedMediaUrl('https://a10.asurahosting.com/api/station/524/ondemand/download/1')).toBe(true);
    expect(isAllowedMediaUrl('https://a10.asurahosting.com:8170/radio.mp3')).toBe(true);
    expect(isAllowedMediaUrl('https://a10.asurahosting.com/hls/radio_iqra_bf/live.m3u8')).toBe(true);
    expect(isAllowedMediaUrl('http://a10.asurahosting.com/radio.mp3')).toBe(false);
    expect(isAllowedMediaUrl('https://exemple.invalid/radio.mp3')).toBe(false);
    expect(isAllowedMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isAllowedMediaUrl('pas une url')).toBe(false);
  });

  it('résout une URL on-demand relative et refuse tout hôte ou schéma étranger', () => {
    expect(
      resolveOnDemandUrl({ download_url: '/api/station/524/ondemand/download/1' }),
    ).toBe('https://a10.asurahosting.com/api/station/524/ondemand/download/1');
    expect(resolveOnDemandUrl({ download_url: '' })).toBeNull();
    expect(
      resolveOnDemandUrl({ download_url: 'https://exemple.invalid/emission.mp3' }),
    ).toBeNull();
    expect(
      resolveOnDemandUrl({ download_url: 'http://a10.asurahosting.com/emission.mp3' }),
    ).toBeNull();
  });
});
