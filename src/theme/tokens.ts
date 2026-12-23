import type { TextStyle } from 'react-native';

/**
 * Design tokens RADIO IQRA BF.
 * Source : stitch_radio_iqra_mobile_design_system/radio_iqra_bf_design_system.md
 * (palette, typographie, espacements, rayons, mouvement). Aucune valeur inventée.
 */

export type ColorScheme = 'light' | 'dark';

export interface ThemeColors {
  /** Vert profond identitaire #073D32 */
  vertProfond: string;
  /** Vert nuit #101C19 */
  vertNuit: string;
  /** Or #C9A44C */
  or: string;
  /** Encre sur or #251A00 */
  onOr: string;
  blanc: string;
  blancCasse: string;
  /** Rouge « EN DIRECT » #BA1A1A */
  live: string;
  onLive: string;
  success: string;
  onSuccess: string;
  // Rôles Material-like clairs/sombres
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  surface: string;
  onSurface: string;
  surfaceContainer: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  /** Fond des surfaces toujours sombres (lecteur, mini-lecteur, en-tête). */
  darkSurface: string;
  darkSurfaceContainer: string;
  darkSurfaceContainerHigh: string;
  darkOnSurface: string;
  darkOnSurfaceVariant: string;
  darkOutline: string;
  darkOutlineVariant: string;
  /** Scrims / ombres. */
  scrim: string;
  overlayOnDark: string;
}

const brand = {
  vertProfond: '#073D32',
  vertNuit: '#101C19',
  or: '#C9A44C',
  onOr: '#251A00',
  blanc: '#FFFFFF',
  blancCasse: '#F5F4EF',
  live: '#BA1A1A',
  onLive: '#FFFFFF',
  success: '#1E4F43',
  onSuccess: '#FFFFFF',
} as const;

export const lightColors: ThemeColors = {
  ...brand,
  primary: '#073D32',
  onPrimary: '#FFFFFF',
  primaryContainer: '#BBEDDD',
  onPrimaryContainer: '#002019',
  secondary: '#775A01',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#FFEFD2',
  onSecondaryContainer: '#251A00',
  surface: '#F5F4EF',
  onSurface: '#101C19',
  surfaceContainer: '#FFFFFF',
  surfaceContainerLow: '#F6FEF9',
  surfaceContainerHigh: '#E6F4EE',
  onSurfaceVariant: '#3D4946',
  outline: '#6D7A76',
  outlineVariant: '#DCE4E0',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',
  darkSurface: '#101C19',
  darkSurfaceContainer: '#152320',
  darkSurfaceContainerHigh: '#1E2E2A',
  darkOnSurface: '#F5F4EF',
  darkOnSurfaceVariant: '#BCCAC4',
  darkOutline: '#86948F',
  darkOutlineVariant: '#27332F',
  scrim: 'rgba(16, 28, 25, 0.45)',
  overlayOnDark: 'rgba(255, 255, 255, 0.08)',
};

export const darkColors: ThemeColors = {
  ...brand,
  primary: '#84B5A6',
  onPrimary: '#002019',
  primaryContainer: '#073D32',
  onPrimaryContainer: '#C9FBEB',
  secondary: '#C9A44C',
  onSecondary: '#251A00',
  secondaryContainer: '#3F2E00',
  onSecondaryContainer: '#FFDF9A',
  surface: '#101C19',
  onSurface: '#F5F4EF',
  surfaceContainer: '#152320',
  surfaceContainerLow: '#0C1613',
  surfaceContainerHigh: '#1E2E2A',
  onSurfaceVariant: '#BCCAC4',
  outline: '#86948F',
  outlineVariant: '#27332F',
  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',
  darkSurface: '#101C19',
  darkSurfaceContainer: '#152320',
  darkSurfaceContainerHigh: '#1E2E2A',
  darkOnSurface: '#F5F4EF',
  darkOnSurfaceVariant: '#BCCAC4',
  darkOutline: '#86948F',
  darkOutlineVariant: '#27332F',
  scrim: 'rgba(0, 0, 0, 0.6)',
  overlayOnDark: 'rgba(255, 255, 255, 0.08)',
};

/** Échelle d'espacement de base 4/8 px. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  section: 32,
} as const;

/** Marges et zones persistantes. */
export const layout = {
  pageMargin: 16,
  touchMin: 48,
  headerHeight: 56,
  tabBarHeight: 64,
  miniPlayerHeight: 64,
  /** Dégagement bas du contenu défilant : mini-lecteur + barre d'onglets + safe area. */
  contentBottomPadding: 144,
  playButtonSize: 80,
  miniPlayButtonSize: 48,
  logoPlaceholderSize: 96,
  playlistArtSize: 56,
} as const;

/** Rayons d'angle. */
export const radius = {
  sm: 6,
  DEFAULT: 10,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

/** Durées de mouvement (ms). */
export const motion = {
  stateChange: 120,
  surfaceEnter: 260,
  surfaceExit: 180,
} as const;

export const fontFamily = {
  displaySemibold: 'CrimsonPro_600SemiBold',
  displayBold: 'CrimsonPro_700Bold',
  body: 'PTSans_400Regular',
  bodyBold: 'PTSans_700Bold',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  icons: 'MaterialSymbolsOutlined',
} as const;

export type TextRole =
  | 'displayLg'
  | 'displayLgMobile'
  | 'headlineLg'
  | 'headlineMd'
  | 'titleLg'
  | 'titleMd'
  | 'bodyLg'
  | 'bodyMd'
  | 'bodySm'
  | 'labelLg'
  | 'labelMd'
  | 'labelSm'
  | 'arabicHeadline'
  | 'arabicBody'
  | 'arabicLabel';

export type Typography = Record<TextRole, TextStyle>;

const frTypography: Typography = {
  displayLg: { fontFamily: fontFamily.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  displayLgMobile: { fontFamily: fontFamily.displayBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.25 },
  headlineLg: { fontFamily: fontFamily.displaySemibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  headlineMd: { fontFamily: fontFamily.displaySemibold, fontSize: 20, lineHeight: 26 },
  titleLg: { fontFamily: fontFamily.bodyBold, fontSize: 18, lineHeight: 24 },
  titleMd: { fontFamily: fontFamily.bodyBold, fontSize: 16, lineHeight: 22, letterSpacing: 0.1 },
  bodyLg: { fontFamily: fontFamily.body, fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: fontFamily.body, fontSize: 14, lineHeight: 21, letterSpacing: 0.1 },
  bodySm: { fontFamily: fontFamily.body, fontSize: 12, lineHeight: 18, letterSpacing: 0.2 },
  labelLg: { fontFamily: fontFamily.bodyBold, fontSize: 14, lineHeight: 20, letterSpacing: 0.2 },
  labelMd: { fontFamily: fontFamily.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.3 },
  labelSm: { fontFamily: fontFamily.bodyBold, fontSize: 12, lineHeight: 14, letterSpacing: 0.4 },
  arabicHeadline: { fontFamily: fontFamily.arabicBold, fontSize: 24, lineHeight: 38 },
  arabicBody: { fontFamily: fontFamily.arabic, fontSize: 17, lineHeight: 28 },
  arabicLabel: { fontFamily: fontFamily.arabicBold, fontSize: 14, lineHeight: 22 },
};

const arTypography: Typography = {
  displayLg: { fontFamily: fontFamily.arabicBold, fontSize: 34, lineHeight: 52 },
  displayLgMobile: { fontFamily: fontFamily.arabicBold, fontSize: 28, lineHeight: 44 },
  headlineLg: { fontFamily: fontFamily.arabicBold, fontSize: 24, lineHeight: 38 },
  headlineMd: { fontFamily: fontFamily.arabicBold, fontSize: 20, lineHeight: 32 },
  titleLg: { fontFamily: fontFamily.arabicBold, fontSize: 18, lineHeight: 30 },
  titleMd: { fontFamily: fontFamily.arabicBold, fontSize: 16, lineHeight: 28 },
  bodyLg: { fontFamily: fontFamily.arabic, fontSize: 16, lineHeight: 28 },
  bodyMd: { fontFamily: fontFamily.arabic, fontSize: 14, lineHeight: 26 },
  bodySm: { fontFamily: fontFamily.arabic, fontSize: 12, lineHeight: 22 },
  labelLg: { fontFamily: fontFamily.arabicBold, fontSize: 14, lineHeight: 24 },
  labelMd: { fontFamily: fontFamily.arabicBold, fontSize: 12, lineHeight: 20 },
  labelSm: { fontFamily: fontFamily.arabicBold, fontSize: 12, lineHeight: 20 },
  arabicHeadline: { fontFamily: fontFamily.arabicBold, fontSize: 24, lineHeight: 38 },
  arabicBody: { fontFamily: fontFamily.arabic, fontSize: 17, lineHeight: 28 },
  arabicLabel: { fontFamily: fontFamily.arabicBold, fontSize: 14, lineHeight: 22 },
};

export function getTypography(language: 'fr' | 'ar'): Typography {
  return language === 'ar' ? arTypography : frTypography;
}

export function getColors(scheme: ColorScheme): ThemeColors {
  return scheme === 'dark' ? darkColors : lightColors;
}
