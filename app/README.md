# Xale Yi – Apprendre le wolof (appli)

Une seule base de code pour **iPhone, Android et le web** (Expo / React Native, SDK 58).

## Ce qu'il y a dedans

- 21 langues : français, anglais, italien, espagnol, portugais, allemand, néerlandais, arabe, pulaar, haoussa, swahili, turc, russe, polonais, roumain, suédois, grec, chinois, japonais, coréen, hindi.
- Design sombre et élégant (noir chaud, ivoire et or, fins motifs wax), polices Fraunces + Manrope.
- 8 leçons par situation (saluer, se présenter, famille, à table, marché, phrases utiles, chiffres, fêtes), 80 phrases, une phrase à la fois puis un quiz.
- Traducteur : on tape dans **n'importe laquelle des 21 langues** (ou en wolof) → le wolof, avec la voix. 130 mots et phrases. Si rien n'est trouvé, l'utilisateur peut demander la traduction.
- Favoris, série de jours, mot du jour, écran Premium (prix affichés, paiement pas encore branché).

## Où changer quoi

| Quoi | Fichier |
|---|---|
| Leçons, phrases et mots en wolof | `src/content/wolof.json` |
| Une langue (interface + traductions) | `src/content/locales/<code>.json` |
| Ajouter une langue | copier `en.json`, traduire, l'ajouter dans `src/content/index.ts` |
| Couleurs et polices | `src/theme.ts` |
| Premium (verrouillage, prix) | `src/config.ts` |
| Icône | `tools/make_icons.py` → `assets/` |

⚠️ **Tout le wolof doit être relu par un locuteur natif avant la sortie.** Les traductions ont été faites par IA : le pulaar, le haoussa et le swahili sont à faire relire en priorité.

## Les voix

- Vraie voix enregistrée : déposer `assets/audio/<id>.mp3` (l'id est le 1er champ de chaque phrase, ex. `sal_03`), puis `python tools/generate_voices.py --index-only`.
- Voix Adia automatique : sur GitHub, onglet **Actions → « Appli Xale Yi – Générer les voix wolof » → Run workflow**. Les fichiers sont ajoutés au projet tout seuls. Une vraie voix déjà présente n'est jamais écrasée.

## Tester

```bash
cd app
npm install
npx expo start          # puis scanner le QR code avec l'appli « Expo Go » sur le téléphone
npx expo start --web    # dans le navigateur
```

## Publier sur les stores (avec EAS, construction dans le cloud — pas besoin de Mac récent)

Identifiant de l'appli : `africa.shaf.xaleyi` (iOS et Android).

1. Créer un compte gratuit sur expo.dev, puis : `npm install -g eas-cli` et `eas login`.
2. `eas build:configure` (une seule fois).
3. **Android** : `eas build -p android` → fichier `.aab` → Play Console, nouvelle appli « Xale Yi », test fermé (12 testeurs pendant 14 jours, comme pour SHAF), puis production.
4. **iPhone** : `eas build -p ios` (se connecter avec le compte Apple Developer, Team KJ2GJ34BMU) puis `eas submit -p ios` → App Store Connect → fiche, captures, envoi en vérification.
5. **Web** : `npx expo export --platform web` → dossier `dist/` à mettre en ligne (Cloudflare Pages, comme shaf.africa, par ex. sur `wolof.shaf.africa`).

À préparer pour les fiches : page de confidentialité, captures d'écran, description dans les 4 langues, catégorie Éducation, public « tous âges ».
