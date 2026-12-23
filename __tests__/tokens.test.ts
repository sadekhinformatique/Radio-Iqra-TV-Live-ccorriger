import { describe, expect, it } from '@jest/globals';

import {
  darkColors,
  fontFamily,
  getColors,
  getTypography,
  layout,
  lightColors,
  motion,
  radius,
  spacing,
} from '@/theme/tokens';

describe('design tokens — identité RADIO IQRA BF', () => {
  it('conserve la palette de marque à l’identique en clair et en sombre', () => {
    for (const colors of [lightColors, darkColors]) {
      expect(colors.vertProfond).toBe('#073D32');
      expect(colors.vertNuit).toBe('#101C19');
      expect(colors.or).toBe('#C9A44C');
      expect(colors.onOr).toBe('#251A00');
      expect(colors.blancCasse).toBe('#F5F4EF');
      expect(colors.live).toBe('#BA1A1A');
    }
  });

  it('définit des surfaces claires et sombres distinctes', () => {
    expect(lightColors.surface).toBe('#F5F4EF');
    expect(darkColors.surface).toBe('#101C19');
    expect(lightColors.surfaceContainer).toBe('#FFFFFF');
    expect(darkColors.surfaceContainer).toBe('#152320');
    expect(getColors('light')).toBe(lightColors);
    expect(getColors('dark')).toBe(darkColors);
  });

  it('applique les espacements, rayons et cibles du design system', () => {
    expect(layout.pageMargin).toBe(16);
    expect(layout.touchMin).toBe(48);
    expect(layout.tabBarHeight).toBe(64);
    expect(layout.miniPlayerHeight).toBe(64);
    expect(layout.contentBottomPadding).toBe(144);
    expect(spacing).toMatchObject({ xs: 4, sm: 8, md: 12, lg: 16, xl: 24, section: 32 });
    expect(radius).toMatchObject({ sm: 6, DEFAULT: 10, md: 12, lg: 16, xl: 20, full: 9999 });
    expect(motion).toMatchObject({ stateChange: 120, surfaceEnter: 260, surfaceExit: 180 });
  });

  it('charge les polices embarquées attendues', () => {
    expect(fontFamily).toMatchObject({
      displaySemibold: 'CrimsonPro_600SemiBold',
      displayBold: 'CrimsonPro_700Bold',
      body: 'PTSans_400Regular',
      bodyBold: 'PTSans_700Bold',
      arabic: 'Amiri_400Regular',
      arabicBold: 'Amiri_700Bold',
      icons: 'MaterialSymbolsOutlined',
    });
  });

  it('sélectionne la typographie selon la langue', () => {
    const fr = getTypography('fr');
    const ar = getTypography('ar');
    expect(fr.displayLg.fontFamily).toBe('CrimsonPro_700Bold');
    expect(fr.bodyLg.fontFamily).toBe('PTSans_400Regular');
    expect(ar.displayLg.fontFamily).toBe('Amiri_700Bold');
    expect(ar.bodyMd.fontFamily).toBe('Amiri_400Regular');
    expect(ar.bodyMd.lineHeight).toBeGreaterThan(ar.bodyMd.fontSize ?? 0);
    // Tailles minimales du design system : 12 px pour les libellés.
    for (const style of Object.values(fr)) {
      expect(style.fontSize ?? 0).toBeGreaterThanOrEqual(12);
    }
    for (const style of Object.values(ar)) {
      expect(style.fontSize ?? 0).toBeGreaterThanOrEqual(12);
    }
  });
});
