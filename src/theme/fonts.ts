/**
 * Polices embarquées (aucun CDN). Les fichiers TTF et leurs licences OFL/Apache
 * vivent dans `assets/fonts/`. Les clés correspondent aux `fontFamily` des tokens.
 */
export const fontAssets = {
  CrimsonPro_600SemiBold: require('../../assets/fonts/CrimsonPro_600SemiBold.ttf'),
  CrimsonPro_700Bold: require('../../assets/fonts/CrimsonPro_700Bold.ttf'),
  PTSans_400Regular: require('../../assets/fonts/PTSans_400Regular.ttf'),
  PTSans_700Bold: require('../../assets/fonts/PTSans_700Bold.ttf'),
  Amiri_400Regular: require('../../assets/fonts/Amiri_400Regular.ttf'),
  Amiri_700Bold: require('../../assets/fonts/Amiri_700Bold.ttf'),
  MaterialSymbolsOutlined: require('../../assets/fonts/MaterialSymbolsOutlined.ttf'),
} as const;
