export type Lang = 'fr' | 'en' | 'it' | 'es';

export type T = Record<Lang, string>;

export type Phrase = {
  /** Identifiant stable : sert aussi de nom au fichier audio (assets/audio/<id>.mp3) */
  id: string;
  /** Le wolof */
  wo: string;
  /** Traduction dans chaque langue */
  t: T;
  /** Petite explication facultative */
  note?: T;
};

export type Lesson = {
  id: string;
  emoji: string;
  color: string;
  title: T;
  subtitle: T;
  phrases: Phrase[];
};
