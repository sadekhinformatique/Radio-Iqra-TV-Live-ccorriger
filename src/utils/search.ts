/** Normalisation de recherche : accents latins, diacritiques arabes, casse et espaces. */

const LATIN_FOLD: Record<string, string> = {
  à: 'a',
  á: 'a',
  â: 'a',
  ä: 'a',
  ã: 'a',
  å: 'a',
  ç: 'c',
  è: 'e',
  é: 'e',
  ê: 'e',
  ë: 'e',
  ì: 'i',
  í: 'i',
  î: 'i',
  ï: 'i',
  ñ: 'n',
  ò: 'o',
  ó: 'o',
  ô: 'o',
  ö: 'o',
  õ: 'o',
  ù: 'u',
  ú: 'u',
  û: 'u',
  ü: 'u',
  ý: 'y',
  ÿ: 'y',
  œ: 'oe',
  æ: 'ae',
};

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[àáâäãåçèéêëìíîïñòóôöõùúûüýÿœæ]/g, (char) => LATIN_FOLD[char] ?? char)
    // Diacritiques arabes (harakat), tatweel.
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Variantes de lettres arabes pour une recherche tolérante.
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Vrai si chaque mot de la requête apparaît dans le texte cumulé (accents/casse ignorés). */
export function matchesSearch(
  fields: readonly (string | null | undefined)[],
  query: string,
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery.length === 0) return true;
  const haystack = normalizeSearchText(fields.filter((field): field is string => Boolean(field)).join(' '));
  return normalizedQuery.split(' ').every((token) => haystack.includes(token));
}
