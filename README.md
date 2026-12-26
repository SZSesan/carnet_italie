# Carnet d’Italie

Application mobile installable pour le séjour à Turin, Milan et Aoste, du 25 au 30 décembre 2026.

- **Accueil** propose une date, un filtre et la progression. Les étapes cochées quittent la vue « À faire ». Ouvrir « Faites » pour les archiver, ou « Archivées » pour les retrouver. Le menu des dates permet aussi de sélectionner les journées archivées.
- **Parcours** permet de choisir plusieurs lieux, d’enregistrer des horaires et notes, de réordonner les étapes ou de changer de journée. Un appui sur le titre permet de renommer la journée. Les options en bas de page permettent de repartir de zéro, de retrouver le programme initial ou de transférer une sauvegarde JSON.
- **Explorer** contient les adresses. « Masquer » retire une proposition du catalogue, de la carte des lieux et des favoris visibles. « Masquées » permet de la restaurer. Les étapes déjà programmées sont conservées. Pour retirer une étape du parcours, utiliser « Retirer » dans Parcours.
- **Dans les guides** réunit deux lectures par fiche. Les liens « Sur ce lieu » parlent de l’adresse ou de la visite. La rubrique « Sur la ville ou la région » élargit la recherche. Dans Explorer, sur la carte des lieux et lors de l’ajout d’une étape, le filtre « Tous les guides » permet de voir les lieux cités par Génération Voyage, par le Petit Futé ou par les deux. Les articles externes s’ouvrent dans un nouvel onglet et nécessitent une connexion.
- **Carte** et **Liste** partagent le même ordre de passage. Les filtres conservent les numéros du parcours complet. Les longs trajets sont proposés en plusieurs tronçons GPS. Les positions et notes sont indicatives. Vérifier les ouvertures pendant les fêtes.

## Accès aux guides

- [Génération Voyage](https://szsesan.github.io/carnet_italie/#explore/generation-voyage)
- [Petit Futé](https://szsesan.github.io/carnet_italie/#explore/petit-fute)
- [Lieux cités par les deux guides](https://szsesan.github.io/carnet_italie/#explore/deux-guides)

Avec un filtre par guide actif, le lien d’Explorer conserve le guide et la ville choisis. Les recherches, les favoris et les notes restent sur l’appareil.

## Données et fonctionnement hors connexion

Le programme et les favoris sont enregistrés dans le navigateur. Les anciennes étapes cochées et les anciens favoris sont repris à la première ouverture. La sauvegarde contient les notes et les adresses personnelles. Garder ce fichier privé.

Ouvrir une première fois le site en ligne pour enregistrer le catalogue, les parcours et le moteur de carte. Le fond de carte OpenStreetMap et le calcul routier nécessitent Internet. Les pointillés relient les étapes à vol d’oiseau. Le calcul à pied ou en voiture utilise les services de routage OpenStreetMap.de et OSRM. La localisation est facultative. En cas d’itinéraire depuis la position GPS, les coordonnées sont communiquées au service de calcul. Les liens GPS ouvrent Google Maps.

## Maintenance

Publication sur [GitHub Pages](https://szsesan.github.io/carnet_italie/) depuis la racine de la branche principale. Les lieux et les étapes d’origine sont définis dans `guide.js`. Les lectures sont associées aux identifiants des lieux dans `lectures.js`. Seuls les articles du champ `mentions` alimentent les filtres par guide. Le champ `related` sert aux lectures sur la ville ou la région. Conserver les identifiants des lieux lors des mises à jour. Pour modifier les ressources préchargées, augmenter ensemble le numéro du cache et celui des ressources dans `sw.js`, `index.html` et `carte.js`.

Le répertoire `vendor` contient Leaflet 1.9.4 distribué sous licence BSD à deux clauses. Ses mentions de licence sont conservées dans chaque fichier.
