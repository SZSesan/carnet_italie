# Carnet d’Italie

Application mobile installable pour le séjour à Turin, Milan et Aoste, du 25 au 30 décembre 2026.

- **Accueil** propose une date, un filtre et la progression. Les étapes cochées quittent la vue « À faire ». Ouvrir « Faites » pour les archiver, ou « Archivées » pour les retrouver. Le menu des dates permet aussi de sélectionner les journées archivées.
- **Parcours** permet de choisir plusieurs lieux, d’enregistrer des horaires et notes, de réordonner les étapes ou de changer de journée. Un appui sur le titre permet de renommer la journée. Les options en bas de page permettent de repartir de zéro, de retrouver le programme initial ou de transférer une sauvegarde JSON.
- **Explorer** contient les adresses. « Masquer » retire une proposition du catalogue, de la carte des lieux et des favoris visibles. « Masquées » permet de la restaurer. Les étapes déjà programmées sont conservées. Pour retirer une étape du parcours, utiliser « Retirer » dans Parcours.
- **Carte** et **Liste** partagent le même ordre de passage. Les filtres conservent les numéros du parcours complet. Les longs trajets sont proposés en plusieurs tronçons GPS. Les positions et notes sont indicatives. Vérifier les ouvertures pendant les fêtes.

## Données et fonctionnement hors connexion

Le programme et les favoris sont enregistrés dans le navigateur. Les anciennes étapes cochées et les anciens favoris sont repris à la première ouverture. La sauvegarde contient les notes et les adresses personnelles. Garder ce fichier privé.

Ouvrir une première fois le site en ligne pour enregistrer le catalogue, les parcours et le moteur de carte. Le fond de carte OpenStreetMap et le calcul routier nécessitent Internet. Les pointillés relient les étapes à vol d’oiseau. Le calcul à pied ou en voiture utilise les services de routage OpenStreetMap.de et OSRM. La localisation est facultative. En cas d’itinéraire depuis la position GPS, les coordonnées sont communiquées au service de calcul. Les liens GPS ouvrent Google Maps.

## Maintenance

Publication sur [GitHub Pages](https://szsesan.github.io/carnet_italie/) depuis la racine de la branche principale. Le guide est défini dans `guide.js`. Conserver les identifiants des lieux lors des mises à jour. Pour modifier les ressources préchargées, augmenter ensemble le numéro du cache et celui des ressources dans `sw.js`, `index.html` et `carte.js`.

Le répertoire `vendor` contient Leaflet 1.9.4 distribué sous licence BSD à deux clauses. Ses mentions de licence sont conservées dans chaque fichier.
