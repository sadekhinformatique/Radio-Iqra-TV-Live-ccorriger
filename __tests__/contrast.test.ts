import { describe, expect, it } from '@jest/globals';

import { darkColors, lightColors } from '@/theme/tokens';

/** Luminance relative WCAG 2.x d'une couleur hexadécimale #RRGGBB. */
function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4]
    .map((offset) => parseInt(value.slice(offset, offset + 2), 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const TEXT_PAIRS: readonly [string, string, string][] = [
  ['clair texte principal / surface', lightColors.onSurface, lightColors.surface],
  ['clair texte principal / carte', lightColors.onSurface, lightColors.surfaceContainer],
  ['clair texte secondaire / surface', lightColors.onSurfaceVariant, lightColors.surface],
  ['clair texte secondaire / carte', lightColors.onSurfaceVariant, lightColors.surfaceContainer],
  ['clair blanc / vert profond', lightColors.onPrimary, lightColors.primary],
  ['clair blanc / brun secondaire', lightColors.onSecondary, lightColors.secondary],
  ['clair encre or / or clair', lightColors.onSecondaryContainer, lightColors.secondaryContainer],
  ['clair blanc / rouge direct', lightColors.onLive, lightColors.live],
  ['clair encre or / or', lightColors.onOr, lightColors.or],
  ['clair vert / surface', lightColors.primary, lightColors.surface],
  ['clair brun / surface', lightColors.secondary, lightColors.surface],
  ['clair rouge / surface', lightColors.error, lightColors.surface],
  ['clair blanc / rouge erreur', lightColors.onError, lightColors.error],
  ['clair encre erreur / fond erreur', lightColors.onErrorContainer, lightColors.errorContainer],
  ['sombre texte principal / surface', darkColors.onSurface, darkColors.surface],
  ['sombre texte secondaire / surface', darkColors.onSurfaceVariant, darkColors.surface],
  ['sombre encre / vert clair', darkColors.onPrimary, darkColors.primary],
  ['sombre encre / or', darkColors.onSecondary, darkColors.secondary],
  ['sombre or clair / brun or', darkColors.onSecondaryContainer, darkColors.secondaryContainer],
  ['sombre blanc / rouge direct', darkColors.onLive, darkColors.live],
  ['sombre encre or / or', darkColors.onOr, darkColors.or],
  ['sombre vert clair / surface', darkColors.primary, darkColors.surface],
  ['sombre or / surface', darkColors.secondary, darkColors.surface],
  ['sombre rouge clair / surface', darkColors.error, darkColors.surface],
  ['sombre encre erreur / rouge erreur', darkColors.onError, darkColors.error],
  ['sombre rose erreur / fond erreur', darkColors.onErrorContainer, darkColors.errorContainer],
];

const UI_PAIRS: readonly [string, string, string][] = [
  ['clair contour / surface', lightColors.outline, lightColors.surface],
  ['sombre contour / surface', darkColors.outline, darkColors.surface],
];

describe('contrastes WCAG 2.1 AA', () => {
  it.each(TEXT_PAIRS)('%s atteint 4.5:1', (_label, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(UI_PAIRS)('%s atteint 3:1 (composants)', (_label, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(3);
  });
});
