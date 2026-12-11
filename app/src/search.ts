import { DICTIONARY } from './content/words';
import { Lang, Phrase } from './content/types';

/** minuscules, sans accents, sans ponctuation */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ñ/g, 'n')
    .replace(/ŋ/g, 'n')
    .replace(/[’'`´\-]/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Mots trop courants pour compter seuls dans une recherche
const STOP = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'de', 'des', 'du', 'd', 'a', 'au', 'et', 'est', 'c', 'ce', 'je', 'j', 'tu', 'il',
  'the', 'an', 'to', 'is', 'of', 'and', 'it', 'i', 'you',
  'il', 'lo', 'gli', 'di', 'e', 'un', 'una', 'che',
  'el', 'los', 'las', 'y', 'es', 'que', 'en',
]);

/** Les morceaux d'une traduction : « Maman, la mère (yaay) » → [« maman », « la mere », « yaay »] */
function segments(s: string): string[] {
  return s
    .split(/[,;()!?¿¡]/)
    .map(norm)
    .filter(Boolean);
}

function scoreText(q: string, qTokens: string[], text: string): number {
  const n = norm(text);
  if (!n) return 0;
  if (n === q) return 100;
  if (segments(text).includes(q)) return 95;
  if (n.startsWith(q + ' ') || n.startsWith(q)) return 80;
  if ((' ' + n + ' ').includes(' ' + q + ' ')) return 70;
  if (q.length >= 3 && n.includes(q)) return 55;
  const words = new Set(n.split(' '));
  const useful = qTokens.filter((t) => !STOP.has(t));
  if (!useful.length) return 0;
  const hit = useful.filter((t) => words.has(t) || [...words].some((w) => t.length >= 4 && w.startsWith(t))).length;
  if (!hit) return 0;
  return 20 + Math.round((30 * hit) / useful.length);
}

export type Hit = { phrase: Phrase; score: number; fromWolof: boolean };

export function search(query: string, lang: Lang, limit = 12): Hit[] {
  const q = norm(query);
  if (!q) return [];
  const qTokens = q.split(' ');
  const hits: Hit[] = [];
  const seen = new Set<string>();
  for (const phrase of DICTIONARY) {
    const a = scoreText(q, qTokens, phrase.t[lang]);
    const b = scoreText(q, qTokens, phrase.wo);
    const score = Math.max(a, b) - phrase.wo.length / 100; // à score égal, les plus courts d'abord
    const key = norm(phrase.wo);
    if (score > 15 && !seen.has(key)) {
      seen.add(key);
      hits.push({ phrase, score, fromWolof: b > a });
    }
  }
  hits.sort((x, y) => y.score - x.score);
  // Si on a trouvé une vraie correspondance, on n'affiche pas les résultats trop éloignés
  const best = hits[0]?.score ?? 0;
  const floor = best >= 90 ? 50 : best >= 60 ? 30 : 0;
  return hits.filter((h) => h.score >= floor).slice(0, limit);
}
