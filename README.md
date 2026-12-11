# Calcul de prix – devis

Petite application mobile (React Native / Expo) pour faire des devis rapidement.

## Ce que fait l'application

- Tu crées tes propres articles : nom, prix unitaire HT, unité (m², heure, pièce…).
- Tu choisis les quantités : le total HT s'additionne automatiquement en bas de l'écran.
- Le bouton **Faire le devis** affiche un devis avec son numéro, sa date, sa durée de validité, tes coordonnées et celles du client, le total HT, la TVA (20 %, 10 %, 5,5 % ou sans TVA) et le total TTC.
- Le bouton **Envoyer le devis** le partage en texte (WhatsApp, SMS, e-mail…).

Aucun module externe n'est nécessaire : tout le code est dans `App.js`.

## Version web (la plus simple pour tester)

Ouvre ce lien sur ton téléphone : **https://baptistemourot3-pixel.github.io/exemple-devis-/**

Cette version web (`index.html`) garde tes articles en mémoire sur le téléphone et peut télécharger le devis en PDF.
Pour l'avoir comme une appli, utilise « Ajouter à l'écran d'accueil » dans le menu du navigateur.

## L'essayer sur ton téléphone (sans rien installer)

1. Va sur [snack.expo.dev](https://snack.expo.dev).
2. Remplace tout le contenu de `App.js` par celui de ce dépôt.
3. Installe l'appli **Expo Go** sur ton téléphone et scanne le QR code.

## Le lancer sur un ordinateur

Il faut [Node.js](https://nodejs.org) installé.

```bash
npx create-expo-app@latest calcul-prix --template blank
cd calcul-prix
# remplace le fichier App.js par celui de ce dépôt
npx expo start
```

Scanne ensuite le QR code affiché avec Expo Go.

## À savoir

Les articles ne sont pas sauvegardés quand on ferme l'application : cette version n'utilise aucun module de sauvegarde.
