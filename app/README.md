# Xale Yi – Apprendre le wolof (appli)

Une seule base de code pour **iPhone, Android et le web** (Expo / React Native, SDK 58).

## Ce qu'il y a dedans

- Choix de la langue : français, anglais, italien, espagnol.
- 8 leçons par situation (saluer, se présenter, famille, à table, marché, phrases utiles, chiffres, fêtes), 80 phrases, une phrase à la fois puis un quiz.
- Traducteur : on tape dans sa langue (ou en wolof) → le wolof, avec la voix. 130 mots et phrases. Si rien n'est trouvé, l'utilisateur peut demander la traduction.
- Favoris, série de jours, mot du jour, écran Premium (prix affichés, paiement pas encore branché).

## Où changer quoi

| Quoi | Fichier |
|---|---|
| Leçons et phrases | `src/content/lessons.ts` |
| Mots du dictionnaire en plus | `src/content/words.ts` |
| Textes de l'interface (4 langues) | `src/i18n.ts` |
| Couleurs et polices | `src/theme.ts` |
| Premium (verrouillage, prix) | `src/config.ts` |
| Icône | `tools/make_icons.py` → `assets/` |

⚠️ **Tout le wolof doit être relu par un locuteur natif avant la sortie.**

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
