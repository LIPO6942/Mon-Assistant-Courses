// Mapping pays -> couleurs drapeau (gradient Tailwind) + emoji
export const COUNTRY_FLAG_MAP: Record<string, { colors: string; emoji: string }> = {
  'Tunisie': { colors: 'from-red-500/20 via-white/10 to-red-500/20', emoji: '🇹🇳' },
  'France': { colors: 'from-blue-500/20 via-white/10 to-red-500/20', emoji: '🇫🇷' },
  'Italie': { colors: 'from-green-500/20 via-white/10 to-red-500/20', emoji: '🇮🇹' },
  'Japon': { colors: 'from-white/10 via-red-500/25 to-white/10', emoji: '🇯🇵' },
  'Mexique': { colors: 'from-green-600/20 via-white/10 to-red-600/20', emoji: '🇲🇽' },
  'Maroc': { colors: 'from-red-600/20 via-green-600/15 to-red-600/20', emoji: '🇲🇦' },
  'Espagne': { colors: 'from-red-500/20 via-yellow-400/20 to-red-500/20', emoji: '🇪🇸' },
  'Grèce': { colors: 'from-blue-600/20 via-white/10 to-blue-600/20', emoji: '🇬🇷' },
  'Inde': { colors: 'from-orange-500/20 via-white/10 to-green-600/20', emoji: '🇮🇳' },
  'Thaïlande': { colors: 'from-red-500/15 via-blue-600/20 to-red-500/15', emoji: '🇹🇭' },
  'Chine': { colors: 'from-red-600/20 via-yellow-400/15 to-red-600/20', emoji: '🇨🇳' },
  'Corée du Sud': { colors: 'from-blue-500/15 via-white/10 to-red-500/15', emoji: '🇰🇷' },
  'Turquie': { colors: 'from-red-600/20 via-white/10 to-red-600/20', emoji: '🇹🇷' },
  'Liban': { colors: 'from-red-500/15 via-green-600/15 to-red-500/15', emoji: '🇱🇧' },
  'Argentine': { colors: 'from-sky-400/20 via-white/10 to-sky-400/20', emoji: '🇦🇷' },
  'Brésil': { colors: 'from-green-500/20 via-yellow-400/20 to-green-500/20', emoji: '🇧🇷' },
  'USA': { colors: 'from-blue-600/15 via-white/10 to-red-500/15', emoji: '🇺🇸' },
  'États-Unis': { colors: 'from-blue-600/15 via-white/10 to-red-500/15', emoji: '🇺🇸' },
  'Vietnam': { colors: 'from-red-600/20 via-yellow-400/15 to-red-600/20', emoji: '🇻🇳' },
  'Pérou': { colors: 'from-red-600/20 via-white/10 to-red-600/20', emoji: '🇵🇪' },
  'Royaume-Uni': { colors: 'from-blue-600/15 via-red-500/15 to-white/10', emoji: '🇬🇧' },
  'Belgique': { colors: 'from-black/10 via-yellow-400/20 to-red-600/20', emoji: '🇧🇪' },
  'Pologne': { colors: 'from-white/10 via-white/5 to-red-500/20', emoji: '🇵🇱' },
  'Hongrie': { colors: 'from-red-500/15 via-white/10 to-green-600/15', emoji: '🇭🇺' },
  'Suède': { colors: 'from-blue-600/20 via-yellow-400/20 to-blue-600/20', emoji: '🇸🇪' },
  'Iran': { colors: 'from-green-600/15 via-white/10 to-red-600/15', emoji: '🇮🇷' },
  'Indonésie': { colors: 'from-red-500/20 via-white/10 to-red-500/20', emoji: '🇮🇩' },
  'Philippines': { colors: 'from-blue-600/15 via-red-500/15 to-yellow-400/15', emoji: '🇵🇭' },
  'Cuba': { colors: 'from-blue-600/15 via-white/10 to-red-500/15', emoji: '🇨🇺' },
  'Sénégal': { colors: 'from-green-600/15 via-yellow-400/15 to-red-500/15', emoji: '🇸🇳' },
  'Éthiopie': { colors: 'from-green-600/15 via-yellow-400/15 to-red-500/15', emoji: '🇪🇹' },
  'Pakistan': { colors: 'from-green-700/20 via-white/10 to-green-700/20', emoji: '🇵🇰' },
  'Jordanie': { colors: 'from-black/10 via-green-600/15 to-red-500/15', emoji: '🇯🇴' },
  'Australie': { colors: 'from-blue-700/15 via-white/10 to-blue-700/15', emoji: '🇦🇺' },
  'Canada': { colors: 'from-red-600/20 via-white/10 to-red-600/20', emoji: '🇨🇦' },
  'Autriche': { colors: 'from-red-500/20 via-white/10 to-red-500/20', emoji: '🇦🇹' },
  'Roumanie': { colors: 'from-blue-600/15 via-yellow-400/15 to-red-500/15', emoji: '🇷🇴' },
  'Venezuela': { colors: 'from-yellow-400/15 via-blue-600/15 to-red-500/15', emoji: '🇻🇪' },
  'Géorgie': { colors: 'from-white/10 via-red-600/20 to-white/10', emoji: '🇬🇪' },
  'Salvador': { colors: 'from-blue-600/20 via-white/10 to-blue-600/20', emoji: '🇸🇻' },
  'Slovaquie': { colors: 'from-white/10 via-blue-600/15 to-red-500/15', emoji: '🇸🇰' },
  'Russie': { colors: 'from-white/10 via-blue-600/15 to-red-500/15', emoji: '🇷🇺' },
  'Singapour': { colors: 'from-red-500/15 via-white/10 to-red-500/15', emoji: '🇸🇬' },
  'Malaisie': { colors: 'from-blue-600/15 via-yellow-400/15 to-red-500/15', emoji: '🇲🇾' },
  'Antilles': { colors: 'from-blue-500/20 via-yellow-400/20 to-green-500/20', emoji: '🏝️' },
  'Martinique': { colors: 'from-blue-600/20 via-white/10 to-blue-600/20', emoji: '🇲🇶' },
  'Guadeloupe': { colors: 'from-blue-600/20 via-yellow-400/20 to-red-500/20', emoji: '🇬🇵' },
  'Caraïbes': { colors: 'from-cyan-500/20 via-yellow-400/20 to-emerald-500/20', emoji: '🌴' },
  'Haïti': { colors: 'from-blue-600/20 via-red-600/20 to-blue-600/20', emoji: '🇭🇹' },
  'Jamaïque': { colors: 'from-green-600/20 via-yellow-400/20 to-black/20', emoji: '🇯🇲' },
  'Chypre': { colors: 'from-white/10 via-amber-500/20 to-white/10', emoji: '🇨🇾' },
  'Ouzbékistan': { colors: 'from-sky-500/20 via-white/10 to-green-500/20', emoji: '🇺🇿' },
  'International': { colors: 'from-primary/15 via-accent/10 to-primary/15', emoji: '🌍' },
};

export function getCountryFlag(tagsOrCountry?: string): { colors: string; emoji: string } | null {
  if (!tagsOrCountry) return null;
  const tagList = tagsOrCountry.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
  for (const [country, data] of Object.entries(COUNTRY_FLAG_MAP)) {
    if (tagList.some(t => country.toLowerCase().includes(t) || t.includes(country.toLowerCase()))) {
      return data;
    }
  }
  for (const tag of tagList) {
    for (const [country, data] of Object.entries(COUNTRY_FLAG_MAP)) {
      if (tag.includes(country.toLowerCase()) || country.toLowerCase().includes(tag)) {
        return data;
      }
    }
  }
  return null;
}
