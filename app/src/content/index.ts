// Tout le contenu de l'appli.
// - wolof.json : les leçons et le wolof (commun à toutes les langues)
// - locales/<code>.json : une langue = interface + traduction de chaque phrase
// ⚠️ Le wolof et les traductions doivent être relus par des locuteurs natifs.
import wolof from './wolof.json';
import ar from './locales/ar.json';
import de from './locales/de.json';
import el from './locales/el.json';
import en from './locales/en.json';
import es from './locales/es.json';
import ff from './locales/ff.json';
import fr from './locales/fr.json';
import ha from './locales/ha.json';
import hi from './locales/hi.json';
import it from './locales/it.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import nl from './locales/nl.json';
import pl from './locales/pl.json';
import pt from './locales/pt.json';
import ro from './locales/ro.json';
import ru from './locales/ru.json';
import sv from './locales/sv.json';
import sw from './locales/sw.json';
import tr from './locales/tr.json';
import zh from './locales/zh.json';

export type Locale = typeof en;
export type Strings = Locale['ui'];

/** Ordre d'affichage : les langues de la diaspora d'abord. */
export const LOCALES: Locale[] = [
  fr, en, it, es, pt, de, nl, ar, ff, ha, sw, tr, ru, pl, ro, sv, el, zh, ja, ko, hi,
] as Locale[];

export type Lang = string;
export const BY_LANG: Record<Lang, Locale> = Object.fromEntries(LOCALES.map((l) => [l.code, l]));
export const loc = (lang: Lang | null | undefined): Locale => BY_LANG[lang ?? 'fr'] ?? fr;

export type Phrase = { id: string; wo: string };
export type Lesson = { id: string; emoji: string; color: string; phrases: Phrase[] };

/** Tout ce que le traducteur connaît */
export const DICTIONARY: Phrase[] = wolof.phrases;
export const BY_ID: Record<string, Phrase> = Object.fromEntries(DICTIONARY.map((p) => [p.id, p]));
export const LESSONS: Lesson[] = wolof.lessons.map((l) => ({ ...l, phrases: l.phrases.map((id) => BY_ID[id]) }));

/** La traduction d'une phrase dans une langue (l'anglais en secours) */
export function meaning(lang: Lang | null, id: string): string {
  const L = loc(lang).phrases as Record<string, string>;
  return L[id] ?? (en.phrases as Record<string, string>)[id] ?? '';
}
export function note(lang: Lang | null, id: string): string | undefined {
  return (loc(lang).notes as Record<string, string>)[id];
}
export function lessonText(lang: Lang | null, id: string): { title: string; subtitle: string } {
  return (loc(lang).lessons as Record<string, { title: string; subtitle: string }>)[id];
}
/** Style à appliquer au texte écrit dans la langue de l'utilisateur (arabe : de droite à gauche) */
export const dirStyle = (lang: Lang | null) =>
  loc(lang).rtl ? ({ writingDirection: 'rtl', textAlign: 'right' } as const) : undefined;
