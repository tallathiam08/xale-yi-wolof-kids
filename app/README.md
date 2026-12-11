# Xale Yi – Apprendre le wolof (appli)

Une seule base de code pour **iPhone, Android et le web** (Expo / React Native, SDK 58).

## Ce qu'il y a dedans

- 21 langues : français, anglais, italien, espagnol, portugais, allemand, néerlandais, arabe, pulaar, haoussa, swahili, turc, russe, polonais, roumain, suédois, grec, chinois, japonais, coréen, hindi.
- Design sombre et élégant (noir chaud, ivoire et or, fins motifs wax), polices Fraunces + Manrope.
- 8 leçons par situation (saluer, se présenter, famille, à table, marché, phrases utiles, chiffres, fêtes), 80 phrases, une phrase à la fois puis un quiz.
- Traducteur : on tape dans **n'importe laquelle des 21 langues** (ou en wolof) → le wolof, avec la voix. 130 mots et phrases. Si rien n'est trouvé, l'utilisateur peut demander la traduction.
- Compte obligatoire : e-mail + mot de passe, Google ou Apple. La progression est sauvegardée dans le compte.
- Essai gratuit de 2 jours à partir de la création du compte, puis abonnement à 9,99 $/mois (écran bloquant).
- Favoris, série de jours, mot du jour, suppression de compte (exigée par Apple et Google).

## Où changer quoi

| Quoi | Fichier |
|---|---|
| Leçons, phrases et mots en wolof | `src/content/wolof.json` |
| Une langue (interface + traductions) | `src/content/locales/<code>.json` |
| Ajouter une langue | copier `en.json`, traduire, l'ajouter dans `src/content/index.ts` |
| Couleurs et polices | `src/theme.ts` |
| Durée de l'essai, prix affiché | `src/config.ts` |
| Icône | `tools/make_icons.py` → `assets/` |

⚠️ **Tout le wolof doit être relu par un locuteur natif avant la sortie.** Les traductions ont été faites par IA : le pulaar, le haoussa et le swahili sont à faire relire en priorité.

## Les voix

- Vraie voix enregistrée : déposer `assets/audio/<id>.mp3` (l'id est le 1er champ de chaque phrase, ex. `sal_03`), puis `python tools/generate_voices.py --index-only`.
- Voix automatiques : la tâche GitHub « Appli Xale Yi – Générer les voix wolof » utilise ElevenLabs (voix « Alimata », comme les dessins animés) et se lance toute seule quand `wolof.json` change. Les 130 voix ont été générées le 11/12. Une vraie voix déjà présente n'est jamais écrasée ; pour refaire une voix, supprimer son fichier et relancer la tâche.
- Prononciation à corriger : ajouter un champ `"tts"` à la phrase dans `wolof.json` (texte lu à voix haute, sans changer ce qui s'affiche).

## Comptes et abonnement : à brancher une seule fois

Sans clés, l'appli tourne en **mode test** (comptes et paiement simulés, un message orange le signale).

1. **Supabase** (nouveau projet « xale-yi », séparé de SHAF)
   - SQL Editor → coller `supabase/setup.sql` → Run (progression + « Supprimer mon compte »).
   - Authentication → Providers : activer Email, Google et Apple.
     - Google : mêmes étapes que pour SHAF (identifiants OAuth Google Cloud).
     - Apple : ajouter `africa.shaf.xaleyi` dans « Client IDs » (connexion native iPhone) + un Services ID pour Android et le web.
   - Authentication → URL Configuration : ajouter `xaleyi://auth` et l'adresse du site web dans les Redirect URLs.
   - Conseillé : désactiver « Confirm email » pour que le compte soit utilisable tout de suite.
2. **App Store Connect / Play Console** : créer l'abonnement mensuel « premium_monthly » à 9,99 $ (pas besoin d'offre d'essai : l'essai de 2 jours est géré par l'appli, sans carte).
3. **RevenueCat** (gratuit jusqu'à 2 500 $/mois de revenus) : créer le projet, relier App Store et Play Store, créer le droit d'accès **premium** et une offre avec le produit mensuel. Pour le web : Web Billing (Stripe).
4. Copier `.env.example` en `.env` et coller les clés (Supabase URL + anon key, clés publiques RevenueCat).
5. L'abonnement utilise des modules natifs : tester avec `eas build --profile development`, pas avec Expo Go.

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
