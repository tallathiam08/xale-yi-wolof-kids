import { Phrase } from './types';
import { LESSONS } from './lessons';

// Mots du dictionnaire qui ne sont pas (encore) dans les leçons.
// w(id, wolof, français, anglais, italien, espagnol)
// ⚠️ À faire relire par un locuteur natif.
const w = (id: string, wo: string, fr: string, en: string, it: string, es: string): Phrase => ({
  id,
  wo,
  t: { fr, en, it, es },
});

const EXTRA: Phrase[] = [
  w('dic_ker', 'Kër', 'La maison', 'House, home', 'La casa', 'La casa'),
  w('dic_xale', 'Xale', 'Enfant', 'Child', 'Bambino', 'Niño'),
  w('dic_xaleyi', 'Xale yi', 'Les enfants', 'The children', 'I bambini', 'Los niños'),
  w('dic_jigeen', 'Jigéen', 'Femme, fille', 'Woman, girl', 'Donna, ragazza', 'Mujer, niña'),
  w('dic_goor', 'Góor', 'Homme', 'Man', 'Uomo', 'Hombre'),
  w('dic_nit', 'Nit', 'Personne, être humain', 'Person', 'Persona', 'Persona'),
  w('dic_jabar', 'Jabar', 'Épouse', 'Wife', 'Moglie', 'Esposa'),
  w('dic_jekker', 'Jëkkër', 'Mari', 'Husband', 'Marito', 'Marido'),
  w('dic_lekk', 'Lekk', 'Manger', 'To eat', 'Mangiare', 'Comer'),
  w('dic_naan', 'Naan', 'Boire', 'To drink', 'Bere', 'Beber'),
  w('dic_dem', 'Dem', 'Partir, aller', 'To go', 'Andare', 'Ir'),
  w('dic_nyew', 'Ñëw', 'Venir', 'To come', 'Venire', 'Venir'),
  w('dic_nelaw', 'Nelaw', 'Dormir', 'To sleep', 'Dormire', 'Dormir'),
  w('dic_jang', 'Jàng', 'Apprendre, étudier, lire', 'To learn, to study, to read', 'Imparare, studiare, leggere', 'Aprender, estudiar, leer'),
  w('dic_liggeey', 'Liggéey', 'Travailler, le travail', 'To work, work', 'Lavorare, il lavoro', 'Trabajar, el trabajo'),
  w('dic_wax', 'Wax', 'Parler, dire', 'To speak, to say', 'Parlare, dire', 'Hablar, decir'),
  w('dic_degg', 'Dégg', 'Entendre, comprendre', 'To hear, to understand', 'Sentire, capire', 'Oír, entender'),
  w('dic_gis', 'Gis', 'Voir', 'To see', 'Vedere', 'Ver'),
  w('dic_xam', 'Xam', 'Savoir, connaître', 'To know', 'Sapere, conoscere', 'Saber, conocer'),
  w('dic_begg', 'Bëgg', 'Vouloir, aimer', 'To want, to like', 'Volere, piacere', 'Querer, gustar'),
  w('dic_am', 'Am', 'Avoir', 'To have', 'Avere', 'Tener'),
  w('dic_jend', 'Jënd', 'Acheter', 'To buy', 'Comprare', 'Comprar'),
  w('dic_jaay', 'Jaay', 'Vendre', 'To sell', 'Vendere', 'Vender'),
  w('dic_tey', 'Tey', 'Aujourd’hui', 'Today', 'Oggi', 'Hoy'),
  w('dic_suba', 'Suba', 'Demain, le matin', 'Tomorrow, morning', 'Domani, la mattina', 'Mañana'),
  w('dic_demb', 'Démb', 'Hier', 'Yesterday', 'Ieri', 'Ayer'),
  w('dic_leegi', 'Léegi', 'Maintenant', 'Now', 'Adesso', 'Ahora'),
  w('dic_guddi', 'Guddi', 'La nuit', 'Night', 'La notte', 'La noche'),
  w('dic_bes', 'Bés', 'Le jour', 'Day', 'Il giorno', 'El día'),
  w('dic_lekkool', 'Lekkool', 'L’école', 'School', 'La scuola', 'La escuela'),
  w('dic_teere', 'Téere', 'Le livre', 'Book', 'Il libro', 'El libro'),
  w('dic_reew', 'Réew', 'Le pays', 'Country', 'Il paese', 'El país'),
  w('dic_dekk', 'Dëkk', 'Ville, village ; habiter', 'Town, village; to live', 'Città, villaggio; abitare', 'Ciudad, pueblo; vivir'),
  w('dic_yoon', 'Yoon', 'Le chemin, la route ; une fois', 'Road, way; a time', 'La strada; una volta', 'El camino; una vez'),
  w('dic_ceeb', 'Ceeb', 'Le riz', 'Rice', 'Il riso', 'El arroz'),
  w('dic_jen', 'Jën', 'Le poisson', 'Fish', 'Il pesce', 'El pescado'),
  w('dic_baax', 'Baax', 'Bon, gentil', 'Good, kind', 'Buono, gentile', 'Bueno, amable'),
  w('dic_rafet', 'Rafet', 'Beau, joli', 'Beautiful, pretty', 'Bello', 'Bonito, hermoso'),
  w('dic_tang', 'Tàng', 'Chaud', 'Hot', 'Caldo', 'Caliente'),
  w('dic_sedd', 'Sedd', 'Froid', 'Cold', 'Freddo', 'Frío'),
  w('dic_lool', 'Lool', 'Beaucoup, très', 'A lot, very', 'Molto', 'Mucho, muy'),
  w('dic_tuuti', 'Tuuti', 'Un peu, petit', 'A little, small', 'Un po’, piccolo', 'Un poco, pequeño'),
  w('dic_yalla', 'Yàlla', 'Dieu', 'God', 'Dio', 'Dios'),
  w('dic_jamm', 'Jàmm', 'La paix', 'Peace', 'La pace', 'La paz'),
  w('dic_sopp', 'Sopp', 'Aimer (quelqu’un)', 'To love (someone)', 'Amare (qualcuno)', 'Amar (a alguien)'),
  w('dic_feebar', 'Feebar', 'Être malade, la maladie', 'To be sick, illness', 'Essere malato, la malattia', 'Estar enfermo, la enfermedad'),
  w('dic_garab', 'Garab', 'Médicament ; arbre', 'Medicine; tree', 'Medicina; albero', 'Medicina; árbol'),
  w('dic_oto', 'Oto', 'La voiture', 'Car', 'La macchina', 'El coche'),
  w('dic_ndaw', 'Ndaw', 'Jeune, petit', 'Young, small', 'Giovane, piccolo', 'Joven, pequeño'),
  w('dic_mag', 'Mag', 'Grand, âgé ; aîné', 'Big, old; elder', 'Grande, anziano', 'Grande, mayor'),
];

/** Tout ce que le traducteur connaît : les phrases des leçons + les mots en plus. */
export const DICTIONARY: Phrase[] = [...LESSONS.flatMap((l) => l.phrases), ...EXTRA];

/** Retrouver une phrase par son identifiant (favoris, audio…). */
export const BY_ID: Record<string, Phrase> = Object.fromEntries(DICTIONARY.map((p) => [p.id, p]));
