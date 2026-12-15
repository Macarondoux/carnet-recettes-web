# Carnet Recettes — première version web

Application en français, sans compte utilisateur, sans dépendance JavaScript et sans serveur de données. Les recettes sont stockées localement dans IndexedDB. Aucun service d’analyse, aucune recette personnelle embarquée. L’application Android reste inchangée.

## Essayer sur Windows

Avec Node.js installé, ouvrir un terminal dans ce dossier et lancer :

```
npm start
```

Ouvrir http://127.0.0.1:4173 dans le navigateur. Le double-clic sur index.html ne convient pas aux modules et au mode hors connexion.

## Publier sur GitHub Pages

1. Créer un dépôt public, par exemple `carnet-recettes-web`, avec la branche `main`.
2. Mettre le contenu de ce dossier à la racine du dépôt (pas le dossier parent). Inclure `.github/workflows/pages.yml`. Ne pas ajouter de sauvegardes de recettes personnelles.
3. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
4. Dans **Actions**, ouvrir **Publier Carnet Recettes** et lancer **Run workflow** si nécessaire. Une fois la publication réussie, l’adresse apparaît dans Settings → Pages.
5. L’adresse sera `https://VOTRE-NOM.github.io/carnet-recettes-web/`.

Autre méthode sans workflow : sélectionner **Deploy from a branch**, branche `main`, dossier `/ (root)` dans Settings → Pages. Les fichiers sont statiques, aucune compilation n’est nécessaire.

## Sur iPhone

Ouvrir l’adresse HTTPS dans Safari → Partager → Sur l’écran d’accueil. Charger une première fois avec Internet pour préparer le mode hors connexion. Le serveur local Windows n’est pas accessible à l’iPhone avec l’adresse 127.0.0.1 : utiliser l’adresse GitHub Pages pour le test sur téléphone.

Android : exporter le JSON CarnetRecettes, le transférer à l’iPhone, puis choisir **⋮ → Importer JSON**. L’import ajoute les recettes, préserve les recettes existantes et remappe leurs liens. Un aperçu du nombre d’ajouts précède la validation. Le filtre de catégorie n’affecte pas l’import/export : le carnet entier est concerné. Les identifiants supérieurs à la précision entière de JavaScript sont refusés explicitement.

L’export produit le même format `CarnetRecettes`, version 1, que l’application Android, avec les quantités de référence. Les coefficients d’affichage ne modifient pas les recettes enregistrées.

## Fonctions

- Catégories AdP, Pâtisserie, Cuisine et Dessert ; recherche sans accents.
- Import/export JSON Android ; doublons identiques ignorés, modifications importées comme copies.
- Création, modification, suppression avec confirmation ; ingrédients groupés, réordonnables par flèches ; unités libres et quantités facultatives.
- Liens entre recettes et adresse web ; notes et préparation.
- Coefficient précis de 0,01 à 100, curseur de 0,1 à 5, × 0,5/× 2 cumulables, saisie d’une quantité ; poids et volumes explicites de la préparation recalculés.
- Ordre des recettes modifiable dans leur catégorie ; cache hors connexion.

Les imports Word/PDF/OCR et exports Word/PDF ne sont pas inclus dans cette première version web. Utiliser Android pour convertir les documents en recettes, puis transférer le JSON. Pas de synchronisation automatique entre appareils. Éviter de modifier le carnet simultanément dans plusieurs onglets.

## Données et mises à jour

Exporter régulièrement une sauvegarde JSON dans Fichiers ou sur un autre appareil. Le stockage navigateur peut être effacé par l’utilisateur ou le système ; il ne remplace pas une sauvegarde. Un autre navigateur, une autre origine ou la navigation privée utilisent un stockage distinct. Sur GitHub Pages, l’origine est partagée entre les dépôts d’un même compte : réserver ce compte aux pages auxquelles vous faites confiance.

Une mise à jour des fichiers ne supprime pas IndexedDB. Pour modifier l’application publiée, augmenter le numéro `CACHE` dans `sw.js` et publier. Fermer toutes les fenêtres du carnet puis rouvrir : le service worker prépare la nouvelle version sans remplacer les fichiers d’une session en cours. Ne pas effacer les données du site pour mettre à jour.

## Validation

`npm test` vérifie le format Android, les liens/identifiants lors des imports, les doublons, les quantités, les limites et les adresses web. Tester aussi sur un véritable iPhone : installation depuis Safari, ouverture après fermeture, mode avion, import puis export d’une copie de sauvegarde. Aucun test sur un iPhone physique n’a encore été effectué.
