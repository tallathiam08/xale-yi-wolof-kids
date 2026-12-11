import { DICTIONARY, Lang, LOCALES, Phrase } from './content';

/** minuscules, sans accents ni ponctuation — marche pour toutes les écritures
 * (pas de \p{…} : le moteur JavaScript des téléphones ne les gère pas toujours) */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ñŋ]/g, 'n')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // voyelles et allongements de l'arabe
    .replace(/[أإآ]/g, 'ا')
    .replace(/[’'`´\-]/g, ' ')
    .replace(/[!-\/:-@\[-`{-~¡¿«»“”„…、，。！？（）：；·•–—♡]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .normalize('NFC');
}

// Mots trop courants pour compter seuls
const STOP = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'de', 'des', 'du', 'd', 'a', 'au', 'et', 'est', 'c', 'ce', 'je', 'j', 'tu', 'il',
  'the', 'an', 'to', 'is', 'of', 'and', 'it', 'i', 'you', 'm', 's',
  'lo', 'gli', 'di', 'e', 'una', 'che', 'el', 'los', 'las', 'y', 'es', 'que', 'en',
  'o', 'os', 'as', 'um', 'uma', 'der', 'die', 'das', 'ich', 'du', 'het', 'een', 'ik', 'je',
]);

// Écritures sans espaces entre les mots (chinois, japonais) ou à mots courts
const noSpaces = (s: string) => /[぀-ヿ㐀-鿿가-힯]/.test(s);

function segments(s: string): string[] {
  return s.split(/[,;()!?¿¡、，。！？（）]/).map(norm).filter(Boolean);
}

function scoreText(q: string, qTokens: string[], text: string): number {
  const n = norm(text);
  if (!n) return 0;
  if (n === q) return 100;
  if (segments(text).includes(q)) return 95;
  if (n.startsWith(q)) return 80;
  if ((' ' + n + ' ').includes(' ' + q + ' ')) return 70;
  if ((q.length >= 3 || (noSpaces(q) && q.length >= 1)) && n.includes(q)) return 55;
  const words = n.split(' ');
  const useful = qTokens.filter((t) => !STOP.has(t));
  if (!useful.length) return 0;
  const hit = useful.filter((t) => words.includes(t) || words.some((w) => t.length >= 4 && w.startsWith(t))).length;
  if (!hit) return 0;
  return 20 + Math.round((30 * hit) / useful.length);
}

export type Hit = { phrase: Phrase; score: number; from: string };

/**
 * Cherche dans le wolof ET dans les 21 langues à la fois :
 * on peut taper « danke », « obrigado », « 谢谢 » ou « jërëjëf ».
 * La langue choisie par l'utilisateur passe un peu devant.
 */
export function search(query: string, lang: Lang, limit = 12): Hit[] {
  const q = norm(query);
  if (!q) return [];
  const qTokens = q.split(' ');
  const hits: Hit[] = [];
  const seen = new Set<string>();
  for (const phrase of DICTIONARY) {
    let best = scoreText(q, qTokens, phrase.wo);
    let from = 'wo';
    for (const L of LOCALES) {
      const t = (L.phrases as Record<string, string>)[phrase.id];
      if (!t) continue;
      const s = scoreText(q, qTokens, t) + (L.code === lang ? 2 : 0);
      if (s > best) {
        best = s;
        from = L.code;
      }
    }
    const score = best - phrase.wo.length / 100; // à score égal, les plus courts d'abord
    const key = norm(phrase.wo);
    if (score > 15 && !seen.has(key)) {
      seen.add(key);
      hits.push({ phrase, score, from });
    }
  }
  hits.sort((x, y) => y.score - x.score);
  const top = hits[0]?.score ?? 0;
  const floor = top >= 90 ? 50 : top >= 60 ? 30 : 0;
  return hits.filter((h) => h.score >= floor).slice(0, limit);
}
