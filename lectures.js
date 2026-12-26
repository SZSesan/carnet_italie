// Liens éditoriaux du carnet. Les titres sont des libellés de navigation.
// « mentions » est réservé aux articles qui parlent du lieu de la fiche.
// « related » regroupe les autres lectures utiles, hors des filtres par guide.
const VISIT_GUIDES = {
  publishers: {
    gv: 'Génération Voyage',
    pf: 'Petit Futé',
    torino: 'Turismo Torino',
    michelin: 'Guide Michelin',
    vda: 'Vallée d’Aoste Tourisme',
    italia: 'Italia.it',
    design: 'Fuorisalone',
    rosso: 'Gambero Rosso',
    artisana: 'L’Artisanà',
  },
  articles: {
    turin: {
      publisher: 'gv',
      title: 'Visiter Turin à pied',
      url: 'https://generationvoyage.fr/visiter-turin-faire-voir/',
    },
    vieTurinoise: {
      publisher: 'gv',
      title: 'Le bicerin, l’aperitivo et les quartiers de Turin',
      url: 'https://generationvoyage.fr/turin-local/',
    },
    cuisineTurin: {
      publisher: 'gv',
      title: 'Dix spécialités à goûter à Turin',
      url: 'https://generationvoyage.fr/specialites-turin/',
    },
    abriTurin: {
      publisher: 'gv',
      title: 'Cafés et promenades à l’abri à Turin',
      url: 'https://generationvoyage.fr/turin-pluie/',
    },
    sortiesTurin: {
      publisher: 'gv',
      title: 'Les cafés historiques et les sorties par temps de pluie',
      url: 'https://generationvoyage.fr/activites-turin-pluie/',
    },
    baladesTurin: {
      publisher: 'gv',
      title: 'Dix balades et visites gratuites à Turin',
      url: 'https://generationvoyage.fr/activites-gratuites-turin/',
    },
    familleTurin: {
      publisher: 'gv',
      title: 'Turin en famille, du palais au marché',
      url: 'https://generationvoyage.fr/activites-famille-turin/',
    },
    museesTurin: {
      publisher: 'gv',
      title: 'Huit musées à découvrir à Turin',
      url: 'https://generationvoyage.fr/musees-turin/',
    },
    saisonsTurin: {
      publisher: 'gv',
      title: 'Turin en solo et les lumières d’hiver',
      url: 'https://generationvoyage.fr/turin-solo/',
    },
    souvenirsTurin: {
      publisher: 'gv',
      title: 'Quels souvenirs rapporter de Turin ?',
      url: 'https://generationvoyage.fr/souvenirs-turin/',
    },
    quartiersTurin: {
      publisher: 'pf',
      title: 'Les quartiers de Turin et leur histoire',
      url: 'https://www.petitfute.com/v50133-turin/decouvrir/d3096-les-quartiers-de-turin/',
    },
    circuitsTurin: {
      publisher: 'pf',
      title: 'Itinéraires à pied dans les quartiers de Turin',
      url: 'https://www.petitfute.com/v50133-turin/quartiers',
    },
    visitesTurin: {
      publisher: 'pf',
      title: 'Les incontournables et les panoramas de Turin',
      url: 'https://www.petitfute.com/v50133-turin/actualite/m17-top-10-insolites-voyage/a38444-que-faire-que-visiter-a-turin-top-16-des-incontournables.html',
    },
    chocolatTurin: {
      publisher: 'pf',
      title: 'Les maisons de chocolat de Turin',
      url: 'https://www.petitfute.com/v50133-turin/decouvrir/d2485-turin-capitale-italienne-du-chocolat/',
    },
    tableTurin: {
      publisher: 'pf',
      title: 'La cuisine et les traditions du Piémont',
      url: 'https://www.petitfute.com/v50133-turin/decouvrir/d3349-gastronomie/',
    },
    artisanatTurin: {
      publisher: 'pf',
      title: 'Artisanat et souvenirs du Piémont',
      url: 'https://www.petitfute.com/r257-piemont/decouvrir/d1981-que-rapporter-artisanat/',
    },
    vertTurin: {
      publisher: 'pf',
      title: 'Turin et ses espaces verts',
      url: 'https://www.petitfute.com/v50133-turin/decouvrir/d3345-la-ville-verte/',
    },
    palaisTurin: {
      publisher: 'pf',
      title: 'Le Palais royal et ses jardins',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229123-palazzo-reale.html',
    },
    parella: {
      publisher: 'torino',
      title: 'Le quartier de Parella et le parc de la Tesoriera',
      url: 'https://turismotorino.org/fr/decouvrir/territoire/torino-metropoli/torino/les-quartiers-de-torino/parella-et-borgo-vittoria',
    },
    milan: {
      publisher: 'gv',
      title: 'Les incontournables de Milan',
      url: 'https://generationvoyage.fr/visiter-milan-faire-voir/',
    },
    museesMilan: {
      publisher: 'gv',
      title: 'Huit musées de Milan, dont Leonardo3',
      url: 'https://generationvoyage.fr/musees-decouvrir-milan/',
    },
    souvenirsMilan: {
      publisher: 'gv',
      title: 'Du panettone aux objets chinés à Milan',
      url: 'https://generationvoyage.fr/souvenirs-milan/',
    },
    tablesMilan: {
      publisher: 'gv',
      title: 'Treize tables à découvrir à Milan',
      url: 'https://generationvoyage.fr/meilleurs-restaurants-milan/',
    },
    vieMilanaise: {
      publisher: 'gv',
      title: 'Les habitudes des Milanais, du café à l’aperitivo',
      url: 'https://generationvoyage.fr/milan-local/',
    },
    cuisineMilan: {
      publisher: 'pf',
      title: 'Les spécialités de la cuisine milanaise',
      url: 'https://www.petitfute.com/v50174-milan/decouvrir/d3422-gastronomie/',
    },
    artisanatMilan: {
      publisher: 'pf',
      title: 'Artisanat et souvenirs de Lombardie',
      url: 'https://www.petitfute.com/r247-lombardie/decouvrir/d1754-que-rapporter-artisanat/',
    },
    itineraireMilan: {
      publisher: 'pf',
      title: 'Visiter Milan en deux ou trois jours',
      url: 'https://www.petitfute.com/v50174-milan/actualite/m17-top-10-insolites-voyage/a37051-que-faire-que-visiter-a-milan-en-2-ou-3-jours-conseils-ditineraire.html',
    },
    quartiersMilan: {
      publisher: 'pf',
      title: 'Promenades dans les quartiers milanais',
      url: 'https://www.petitfute.com/v50174-milan/quartiers/',
    },
    vallee: {
      publisher: 'gv',
      title: 'Sept découvertes dans la Vallée d’Aoste',
      url: 'https://generationvoyage.fr/visiter-vallee-aoste-faire-voir/',
    },
    aosteAntique: {
      publisher: 'gv',
      title: 'Aoste romaine et paysages de la vallée',
      url: 'https://generationvoyage.fr/vallee-aoste-concentre-merveilles/',
    },
    visitesAoste: {
      publisher: 'pf',
      title: 'Vestiges romains et patrimoine de la vallée',
      url: 'https://www.petitfute.com/r249-vallee-d-aoste/actualite/m17-top-10-insolites-voyage/a51763-que-faire-que-visiter-dans-la-vallee-daoste-les-8-plus-beaux-endroits.html',
    },
    traditionsAoste: {
      publisher: 'pf',
      title: 'Saveurs, marché de Noël et artisanat valdôtains',
      url: 'https://www.petitfute.com/r249-vallee-d-aoste/actualite/m4-idees-week-end-et-vacances/a54097-la-vallee-daoste-la-perle-des-montagnes-italiennes.html',
    },
    hiverAoste: {
      publisher: 'pf',
      title: 'De la ville d’Aoste aux pistes de Pila',
      url: 'https://www.petitfute.com/r249-vallee-d-aoste/actualite/m17-top-10-insolites-voyage/a54081-que-faire-dans-la-vallee-daoste-en-hiver-10-experiences-a-ne-pas-manquer.html',
    },
    saveursAoste: {
      publisher: 'italia',
      title: 'Les produits du terroir valdôtain',
      url: 'https://www.italia.it/fr/vallee-d-aoste/que-faire/vallee-daoste--saveurs-de-haute-altitude',
    },
    noelAoste: {
      publisher: 'vda',
      title: 'Les fêtes à Aoste et à Pila',
      url: 'https://balteus.lovevda.it/fr/base-de-donnees/8/a-la-une/valle-d-aosta/aoste-et-pila-la-magie-des-fetes-entre-ville-et-montagne/9066564',
    },
    'gv-lyon': {
      publisher: 'gv',
      title: 'Les incontournables de Lyon',
      url: 'https://generationvoyage.fr/visiter-lyon-faire-voir/',
    },
    'pf-lyon': {
      publisher: 'pf',
      title: 'À pied dans les quartiers de Lyon',
      url: 'https://www.petitfute.com/v36111-0-lyon-69000/quartiers/',
    },
    'pf-consolata': {
      publisher: 'pf',
      title: 'Le sanctuaire de la Consolata',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229148-sanctuaire-de-la-consolata.html',
    },
    'pf-borgodora': {
      publisher: 'pf',
      title: 'Balôn et Gran Balôn, les puces de Turin',
      url: 'https://www.petitfute.com/v50133-turin/c1168-shopping-mode-cadeaux/c1077-bons-plans/c468-braderie-brocante-puces/229001-balon-et-gran-balon.html',
    },
    'pf-castello': {
      publisher: 'pf',
      title: 'Les monuments de la Piazza Castello',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c937-monuments/204825-piazza-castello.html',
    },
    'pf-subalpina': {
      publisher: 'pf',
      title: 'Sous la verrière de la Galleria Subalpina',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c975-rue-place-quartier/229052-galleria-subalpina.html',
    },
    'pf-carignano': {
      publisher: 'pf',
      title: 'La place Carignano et ses façades',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c975-rue-place-quartier/229119-piazza-carignano.html',
    },
    'gv-sancarlo': {
      publisher: 'gv',
      title: 'Visiter la Piazza San Carlo',
      url: 'https://generationvoyage.fr/activites/piazza-san-carlo-turin-a330010/',
    },
    'pf-sancarlo': {
      publisher: 'pf',
      title: 'La place et ses cafés historiques',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c975-rue-place-quartier/229130-piazza-san-carlo.html',
    },
    'pf-viapo': {
      publisher: 'pf',
      title: 'Au fil des arcades de la Via Po',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c975-rue-place-quartier/229167-via-po.html',
    },
    'pf-monte': {
      publisher: 'pf',
      title: 'Le belvédère du Monte dei Cappuccini',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c925-edifice-religieux/229098-monte-dei-cappuccini-chiesa-santa-maria-al-monte.html',
    },
    'torino-tesoriera': {
      publisher: 'torino',
      title: 'Le jardin historique de la Tesoriera',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/outdoor/parco-della-tesoriera/',
    },
    'pf-pellerina': {
      publisher: 'pf',
      title: 'Le parc de la Pellerina',
      url: 'https://www.petitfute.com/v50133-turin/c1171-sports-loisirs/c1301-complexe-multisports/2009085-parco-della-pellerina.html',
    },
    'gv-valentino': {
      publisher: 'gv',
      title: 'Se promener au parc du Valentino',
      url: 'https://generationvoyage.fr/activites/parco-valentino-turin-a329715/',
    },
    'pf-valentino': {
      publisher: 'pf',
      title: 'Les jardins au bord du Pô',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c971-parc-jardin/229124-parco-del-valentino.html',
    },
    'torino-cavalieri': {
      publisher: 'torino',
      title: 'Le parc de la Piazza d’Armi',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/outdoor/parco-cavalieri-di-vittorio-veneto',
    },
    'torino-europa': {
      publisher: 'torino',
      title: 'Le jardin et la vue sur Turin',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/outdoor/parco-europa',
    },
    'pf-luci': {
      publisher: 'pf',
      title: 'Les installations de Luci d’Artista',
      url: 'https://www.petitfute.com/v50133-turin/c1170-manifestation-evenement/c270-spectacle-historique-sons-et-lumieres/467153-luci-d-artista.html',
    },
    'gv-venaria': {
      publisher: 'gv',
      title: 'Préparer sa visite à Venaria Reale',
      url: 'https://generationvoyage.fr/activites/palais-royal-venaria-turin-a334437/',
    },
    'pf-venaria': {
      publisher: 'pf',
      title: 'Le palais et les jardins de Venaria',
      url: 'https://www.petitfute.com/v62779-venaria-reale/c1173-visites-points-d-interet/c937-monuments/c947-palais/229182-reggia-di-venaria.html',
    },
    'gv-reali': {
      publisher: 'gv',
      title: 'Visiter le Palais royal de Turin',
      url: 'https://generationvoyage.fr/activites/palais-royal-turin-a330207/',
    },
    'pf-reali': {
      publisher: 'pf',
      title: 'Les collections des Musei Reali',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/2014029-musei-reali.html',
    },
    'gv-madama': {
      publisher: 'gv',
      title: 'Préparer sa visite du Palazzo Madama',
      url: 'https://generationvoyage.fr/activites/palazzo-madama-turin-a329571/',
    },
    'pf-madama': {
      publisher: 'pf',
      title: 'Du château médiéval au palais baroque',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229122-palazzo-madama-museo-civico-d-arte-antica.html',
    },
    'gv-cinema': {
      publisher: 'gv',
      title: 'Le musée du Cinéma et la Mole',
      url: 'https://generationvoyage.fr/activites/musee-national-cinema-turin-a334376/',
    },
    'pf-cinema': {
      publisher: 'pf',
      title: 'À voir dans les salles du musée',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229107-museo-nazionale-del-cinema-mole-antonelliana.html',
    },
    'gv-egizio': {
      publisher: 'gv',
      title: 'Organiser sa visite du musée égyptien',
      url: 'https://generationvoyage.fr/activites/musee-egyptien-turin-a329908/',
    },
    'pf-egizio': {
      publisher: 'pf',
      title: 'Les collections du Museo Egizio',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229110-musee-egyptien.html',
    },
    'gv-lavazza': {
      publisher: 'gv',
      title: 'Le parcours de visite du musée Lavazza',
      url: 'https://generationvoyage.fr/activites/musee-lavazza-turin-a329721/',
    },
    'pf-lavazza': {
      publisher: 'pf',
      title: 'Dans les coulisses du café',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/2204023-museo-lavazza.html',
    },
    'gv-mauto': {
      publisher: 'gv',
      title: 'Visiter le musée de l’Automobile',
      url: 'https://generationvoyage.fr/activites/musee-national-automobile-turin-a330002/',
    },
    'pf-mauto': {
      publisher: 'pf',
      title: 'Les collections du MAUTO',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229104-mauto-museo-nazionale-dell-automobile.html',
    },
    'pf-agnelli': {
      publisher: 'pf',
      title: 'La pinacothèque au sommet du Lingotto',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/c965-peinture-sculpture-beaux-arts/229133-pinacoteca-agnelli.html',
    },
    'gv-juve': {
      publisher: 'gv',
      title: 'Préparer la visite du stade de la Juventus',
      url: 'https://generationvoyage.fr/activites/stade-juventus-turin-a334120/',
    },
    'pf-juve': {
      publisher: 'pf',
      title: 'Le stade et le Juventus Museum',
      url: 'https://www.petitfute.com/v50133-turin/c1171-sports-loisirs/c1260-sports-collectifs/c1261-football/641615-allianz-stadium-juventus-museum.html',
    },
    'pf-risorg': {
      publisher: 'pf',
      title: 'Le musée du Risorgimento au Palazzo Carignano',
      url: 'https://www.petitfute.com/v50133-turin/c1173-visites-points-d-interet/c958-musee/229108-palazzo-carignano-museo-del-risorgimento.html',
    },
    'pf-bicerin': {
      publisher: 'pf',
      title: 'Le café Al Bicerin, place de la Consolata',
      url: 'https://www.petitfute.com/v50133-turin/c1169-s-amuser-sortir/c182-bar-cafe/204800-al-bicerin.html',
    },
    'pf-gobino': {
      publisher: 'pf',
      title: 'Les chocolats de Guido Gobino',
      url: 'https://www.petitfute.com/v50133-turin/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/c668-chocolatier/229059-guido-gobino.html',
    },
    'pf-mulassano': {
      publisher: 'pf',
      title: 'Le café Mulassano et ses tramezzini',
      url: 'https://www.petitfute.com/v50133-turin/c1169-s-amuser-sortir/c182-bar-cafe/204806-caffe-mulassano-1907.html',
    },
    'rosso-capello': {
      publisher: 'rosso',
      title: 'La pâtisserie de Parella · en italien',
      url: 'https://www.gamberorosso.it/luoghi/locali/caffe-bar/capello',
    },
    'pf-fiorio': {
      publisher: 'pf',
      title: 'L’histoire du café Fiorio',
      url: 'https://www.petitfute.com/v50133-turin/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/c670-glacier/276032-caffe-fiorio-1780.html',
    },
    'pf-baratti': {
      publisher: 'pf',
      title: 'Le salon Baratti & Milano',
      url: 'https://www.petitfute.com/v50133-turin/c1169-s-amuser-sortir/c182-bar-cafe/c219-coffee-shop-et-salon-de-the/275701-baratti-milano-1858.html',
    },
    'torino-agiordano': {
      publisher: 'torino',
      title: 'La fabrication des chocolats Giordano',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/vins-et-gastronomie/agiordano-torino',
    },
    'pf-olsen': {
      publisher: 'pf',
      title: 'Pâtisseries et salon de thé Olsen',
      url: 'https://www.petitfute.com/v50133-turin/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/c671-patisserie/2094298-olsen.html',
    },
    'pf-portapalazzo': {
      publisher: 'pf',
      title: 'Le marché de Porta Palazzo',
      url: 'https://www.petitfute.com/v50133-turin/c650-produits-gourmands-vins/c1106-marches-halles/229138-mercato-di-porta-palazzo.html',
    },
    'pf-luxemburg': {
      publisher: 'pf',
      title: 'La librairie internationale Luxemburg',
      url: 'https://www.petitfute.com/v50133-turin/c1168-shopping-mode-cadeaux/c521-librairie/229089-libreria-internazionale-luxemburg.html',
    },
    'torino-creativity': {
      publisher: 'torino',
      title: 'Les créateurs de la boutique · en italien',
      url: 'https://turismotorino.org/it/visita/cosa-fare-e-vedere/shopping/creativity-oggetti',
    },
    'torino-sanemporium': {
      publisher: 'torino',
      title: 'Le marché des créateurs de San Salvario',
      url: 'https://turismotorino.org/fr/decouvrir/evenements/san-salvario-emporium',
    },
    'pf-vitel': {
      publisher: 'pf',
      title: 'La cuisine du Vitel Étonné',
      url: 'https://www.petitfute.com/v50133-turin/c1165-restaurants/c1031-cuisines-du-monde/204773-le-vitel-etonne.html',
    },
    'pf-scannabue': {
      publisher: 'pf',
      title: 'La table de Scannabue à San Salvario',
      url: 'https://www.petitfute.com/v50133-turin/c1165-restaurants/c1031-cuisines-du-monde/1392204-scannabue.html',
    },
    'rosso-perino': {
      publisher: 'rosso',
      title: 'Le pain et les pauses chez Perino Vesco · en italien',
      url: 'https://www.gamberorosso.it/luoghi/locali/panetteria/perino-vesco',
    },
    'pf-caffesancarlo': {
      publisher: 'pf',
      title: 'Le café de la Piazza San Carlo',
      url: 'https://www.petitfute.com/v50133-turin/c1169-s-amuser-sortir/c182-bar-cafe/229017-caffe-san-carlo-1822.html',
    },
    'torino-chocostory': {
      publisher: 'torino',
      title: 'Les secrets du chocolat et du gianduja',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/musees-et-patrimoine/choco-story-torino-museo-del-cioccolato-e-del-gianduja',
    },
    'torino-micca': {
      publisher: 'torino',
      title: 'Le siège de Turin et les galeries souterraines',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/musees-et-patrimoine/museo-civico-pietro-micca-e-dellassedio-di-torino-del-1706/',
    },
    'torino-gdit': {
      publisher: 'torino',
      title: 'Le musée et ses expositions à Turin',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/musees-et-patrimoine/gallerie-ditalia',
    },
    'torino-maca': {
      publisher: 'torino',
      title: 'Découvrir le musée de l’environnement',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/musees-et-patrimoine/m-ac-a-museo-a-come-ambiente',
    },
    'gv-duomo': {
      publisher: 'gv',
      title: 'La cathédrale et ses terrasses',
      url: 'https://generationvoyage.fr/activites/duomo-cathedrale-milan-a334657/',
    },
    'pf-duomo': {
      publisher: 'pf',
      title: 'L’architecture du Duomo',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c925-edifice-religieux/c927-eglise-cathedrale-basilique-chapelle/228426-duomo.html',
    },
    'gv-galleria-m': {
      publisher: 'gv',
      title: 'Visiter la Galleria Vittorio Emanuele II',
      url: 'https://generationvoyage.fr/activites/galleria-vittorio-emanuele-ii-milan-a333258/',
    },
    'pf-galleria-m': {
      publisher: 'pf',
      title: 'Sous la coupole de la galerie',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c958-musee/228456-galleria-vittorio-emanuele-ii.html',
    },
    'gv-brera': {
      publisher: 'gv',
      title: 'Ruelles, galeries et bonnes adresses de Brera',
      url: 'https://generationvoyage.fr/activites/brera-milan-a334731/',
    },
    'gv-cenacolo': {
      publisher: 'gv',
      title: 'Voir La Cène de Léonard de Vinci',
      url: 'https://generationvoyage.fr/activites/la-cene-leonard-de-vinci-milan-a334534/',
    },
    'pf-cenacolo': {
      publisher: 'pf',
      title: 'Le réfectoire et la fresque de Léonard',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c925-edifice-religieux/c927-eglise-cathedrale-basilique-chapelle/228327-cenacolo-vinciano.html',
    },
    'gv-scala': {
      publisher: 'gv',
      title: 'Visiter la Scala de Milan',
      url: 'https://generationvoyage.fr/activites/la-scala-milan-a334599/',
    },
    'pf-scala': {
      publisher: 'pf',
      title: 'Les collections du musée du théâtre',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c958-musee/228553-museo-teatrale-alla-scala.html',
    },
    'gv-sforza': {
      publisher: 'gv',
      title: 'Explorer le château des Sforza',
      url: 'https://generationvoyage.fr/activites/chateau-sforza-milan-a334524/',
    },
    'pf-sforza': {
      publisher: 'pf',
      title: 'Les musées du Castello Sforzesco',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c937-monuments/c949-chateau/228373-castello-sforzesco.html',
    },
    'gv-navigli': {
      publisher: 'gv',
      title: 'Les Navigli, quartier des canaux',
      url: 'https://generationvoyage.fr/activites/navigli-milan-a332348/',
    },
    'pf-navigli': {
      publisher: 'pf',
      title: 'Balade le long des canaux',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c975-rue-place-quartier/228562-navigli.html',
    },
    'pf-princi': {
      publisher: 'pf',
      title: 'La boulangerie Princi de Via Speronari',
      url: 'https://www.petitfute.com/v50174-milan/c1165-restaurants/c126-restauration-rapide-a-domicile/380558-princi.html',
    },
    'pf-marchesi': {
      publisher: 'pf',
      title: 'Marchesi dans la Galleria Vittorio Emanuele II',
      url: 'https://www.petitfute.com/v50174-milan/c1169-s-amuser-sortir/c182-bar-cafe/1639048-marchesi.html',
    },
    'michelin-trippa': {
      publisher: 'michelin',
      title: 'La cuisine de Trippa, Via Vasari',
      url: 'https://guide.michelin.com/fr/fr/lombardia/milano/restaurant/trippa',
    },
    'pf-peck': {
      publisher: 'pf',
      title: 'Dans les rayons de l’épicerie Peck',
      url: 'https://www.petitfute.com/v50174-milan/c650-produits-gourmands-vins/c1104-epicerie/c655-epicerie-fine/228601-peck.html',
    },
    'pf-luini': {
      publisher: 'pf',
      title: 'Les panzerotti de Luini',
      url: 'https://www.petitfute.com/v50174-milan/c1165-restaurants/c126-restauration-rapide-a-domicile/437135-luini-panzerotti.html',
    },
    'pf-milanese': {
      publisher: 'pf',
      title: 'La Trattoria Milanese de Via Santa Marta',
      url: 'https://www.petitfute.com/v50174-milan/c1165-restaurants/c1031-cuisines-du-monde/c1036-cuisine-mediterraneenne/c82-restaurant-italien/380289-trattoria-milanese.html',
    },
    'pf-longoni': {
      publisher: 'pf',
      title: 'La boulangerie Longoni de Via Tiraboschi',
      url: 'https://www.petitfute.com/v50174-milan/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/c667-boulangerie/2087926-panificio-davide-longoni.html',
    },
    'pf-pave': {
      publisher: 'pf',
      title: 'Petit déjeuner et panettone chez Pavé',
      url: 'https://www.petitfute.com/v50174-milan/c1169-s-amuser-sortir/c182-bar-cafe/1651910-pave.html',
    },
    'pf-pattini': {
      publisher: 'pf',
      title: 'Pattini, le fournil de Brera',
      url: 'https://www.petitfute.com/v50174-milan/c1169-s-amuser-sortir/c182-bar-cafe/2173741-pattini-il-forno-di-brera.html',
    },
    'rosso-orsonero': {
      publisher: 'rosso',
      title: 'Le café de spécialité d’Orsonero · en italien',
      url: 'https://www.gamberorosso.it/luoghi/locali/caffe-bar/orsonero-coffee/',
    },
    'pf-cucchi': {
      publisher: 'pf',
      title: 'La pâtisserie Cucchi du Corso Genova',
      url: 'https://www.petitfute.com/v50174-milan/c1169-s-amuser-sortir/c182-bar-cafe/1709477-pasticceria-cucchi.html',
    },
    'pf-cova': {
      publisher: 'pf',
      title: 'Le café Cova de Via Montenapoleone',
      url: 'https://www.petitfute.com/v50174-milan/c1169-s-amuser-sortir/c182-bar-cafe/228352-caffe-cova.html',
    },
    'pf-pettinaroli': {
      publisher: 'pf',
      title: 'Papiers et cartes chez Pettinaroli',
      url: 'https://www.petitfute.com/v50174-milan/c1168-shopping-mode-cadeaux/c1176-cadeaux/1959489-pettinaroli.html',
    },
    'design-paravicini': {
      publisher: 'design',
      title: 'La céramique de Paravicini en vidéo · en italien',
      url: 'https://www.fuorisalone.it/it/tv/video/292/incantevoli-ceramiche-laboratorio-paravicini',
    },
    'gv-brerart': {
      publisher: 'gv',
      title: 'Préparer sa visite de la pinacothèque',
      url: 'https://generationvoyage.fr/activites/pinacotheque-brera-a334616/',
    },
    'pf-brerart': {
      publisher: 'pf',
      title: 'Les œuvres de la Pinacoteca di Brera',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c958-musee/205313-pinacoteca-di-brera.html',
    },
    'gv-scienza': {
      publisher: 'gv',
      title: 'Le musée des Sciences et des Techniques',
      url: 'https://generationvoyage.fr/activites/musee-science-technologie-leonard-de-vinci-milan-a334303/',
    },
    'gv-novecento': {
      publisher: 'gv',
      title: 'Découvrir le Museo del Novecento',
      url: 'https://generationvoyage.fr/activites/museo-del-novecento-milan-a330260/',
    },
    'pf-novecento': {
      publisher: 'pf',
      title: 'L’art du XXᵉ siècle face au Duomo',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c958-musee/463346-museo-del-novecento.html',
    },
    'gv-sansiro': {
      publisher: 'gv',
      title: 'Visiter le stade de San Siro',
      url: 'https://generationvoyage.fr/activites/stade-san-siro-milan-a334611/',
    },
    'pf-sansiro': {
      publisher: 'pf',
      title: 'Le musée et le stade milanais',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c958-musee/228554-stadio-san-siro.html',
    },
    'gv-sempione': {
      publisher: 'gv',
      title: 'Balade au parc Sempione',
      url: 'https://generationvoyage.fr/activites/parco-sempione-milan-a330142/',
    },
    'pf-sempione': {
      publisher: 'pf',
      title: 'Le parc derrière le château',
      url: 'https://www.petitfute.com/v50174-milan/c1173-visites-points-d-interet/c971-parc-jardin/228600-parco-sempione.html',
    },
    'gv-bard': {
      publisher: 'gv',
      title: 'Accès et visite du fort de Bard',
      url: 'https://generationvoyage.fr/activites/fort-bard-vallee-aoste-a329871/',
    },
    'pf-bard': {
      publisher: 'pf',
      title: 'L’histoire de la forteresse',
      url: 'https://www.petitfute.com/v50168-bard/c1173-visites-points-d-interet/c937-monuments/c945-militaire/205191-forte-di-bard.html',
    },
    'pf-aoste': {
      publisher: 'pf',
      title: 'Guide de la ville d’Aoste',
      url: 'https://www.petitfute.com/v50156-aoste/',
    },
    'pf-porta': {
      publisher: 'pf',
      title: 'La porte monumentale de la ville romaine',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c937-monuments/c967-ouvrage-d-art/205064-porte-pretorienne.html',
    },
    'pf-aosta-cat': {
      publisher: 'pf',
      title: 'La cathédrale Notre-Dame-de-l’Assomption',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c925-edifice-religieux/c927-eglise-cathedrale-basilique-chapelle/205067-cathedrale-notre-dame-de-l-assomption.html',
    },
    'vda-pila': {
      publisher: 'vda',
      title: 'La liaison en télécabine entre Aoste et Pila',
      url: 'https://balteus.lovevda.it/fr/base-de-donnees/5/remontees-mecaniques/aoste/telecabine-aosta-pila/4683',
    },
    'pf-nando': {
      publisher: 'pf',
      title: 'L’osteria de la Via Sant’Anselmo',
      url: 'https://www.petitfute.com/v50156-aoste/c1165-restaurants/c1031-cuisines-du-monde/444835-osteria-da-nando.html',
    },
    'michelin-nando': {
      publisher: 'michelin',
      title: 'Les spécialités de la maison Da Nando',
      url: 'https://guide.michelin.com/fr/fr/valle-d-aosta/aosta/restaurant/osteria-da-nando?millesime=1q07ft',
    },
    'pf-artisanat_aoste': {
      publisher: 'pf',
      title: 'L’artisanat valdôtain chez L’Artisanà',
      url: 'https://www.petitfute.com/v50156-aoste/c1085-maison-deco-jardin/c1066-artisanat-d-art/228795-l-artisana.html',
    },
    'artisana-artisanat_aoste': {
      publisher: 'artisana',
      title: 'La nouvelle boutique, place Chanoux',
      url: 'https://lartisana.vda.it/fr/developpement-dentreprise/points-de-vente/les-boutiques/aoste/',
    },
    'vda-oca': {
      publisher: 'vda',
      title: 'La cuisine de l’Osteria dell’Oca',
      url: 'https://balteus.lovevda.it/fr/base-de-donnees/16/restaurants/aosta/osteria-dell-oca/2412',
    },
    'vda-aldenteao': {
      publisher: 'vda',
      title: 'Le restaurant Aldente à Aoste',
      url: 'https://balteus.lovevda.it/fr/base-de-donnees/16/restaurants/aosta/aldente-trattoria-italiana/2991',
    },
    'pf-bottegaccia': {
      publisher: 'pf',
      title: 'Les produits de La Bottegaccia',
      url: 'https://www.petitfute.com/v50156-aoste/c1165-restaurants/1879842-la-bottegaccia.html',
    },
    'michelin-nazionale': {
      publisher: 'michelin',
      title: 'La table de Paolo Griffa au Caffè Nazionale',
      url: 'https://guide.michelin.com/fr/fr/valle-d-aosta/aosta/restaurant/paolo-griffa-al-caffe-nazionale?millesime=1q07ft',
    },
    'pf-cripto': {
      publisher: 'pf',
      title: 'Sous le forum romain d’Aoste',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c937-monuments/c1156-monuments-antiques/446787-cryptoportique-romain.html',
    },
    'pf-megamuseo': {
      publisher: 'pf',
      title: 'Les vestiges de Saint-Martin-de-Corléans',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c976-archeologie-artisanat-science-et-technique/c973-site-archeologique/1879890-site-megalithique-de-saint-martin-de-corleans.html',
    },
    'pf-orsoao': {
      publisher: 'pf',
      title: 'La collégiale et le cloître de Saint-Ours',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c925-edifice-religieux/c927-eglise-cathedrale-basilique-chapelle/205066-complexe-de-saint-ours.html',
    },
    'pf-arco': {
      publisher: 'pf',
      title: 'L’arc d’Auguste, à l’entrée d’Aoste',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c937-monuments/c1156-monuments-antiques/205063-arc-d-auguste.html',
    },
    perla: {
      publisher: 'torino',
      title: 'Dans les ateliers de La Perla di Torino',
      url: 'https://turismotorino.org/fr/decouvrir/a-voir-a-faire/visites-d-entreprises/la-perla-di-torino',
    },
    glacier: {
      publisher: 'pf',
      title: 'Autre adresse de Marchetti, Piazza C.L.N.',
      url: 'https://www.petitfute.com/v50133-turin/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/1668287-alberto-marchetti.html',
    },
    chataignes: {
      publisher: 'pf',
      title: 'Autre boutique de Galli, Corso di Porta Romana',
      url: 'https://www.petitfute.com/v50174-milan/c650-produits-gourmands-vins/c1107-pains-gateaux-chocolats-glaces/c669-confiserie-dragees/380567-giovanni-galli.html',
    },
    chanoux: {
      publisher: 'pf',
      title: 'La place Émile Chanoux',
      url: 'https://www.petitfute.com/v50156-aoste/c1173-visites-points-d-interet/c975-rue-place-quartier/205068-place-chanoux.html',
    },
    gratuitMilan: {
      publisher: 'gv',
      title: 'Découvrir Milan gratuitement',
      url: 'https://generationvoyage.fr/activites-gratuites-milan/',
    },
  },
  places: {
    lyon: {
      mentions: ['gv-lyon', 'pf-lyon'],
    },
    home: {
      mentions: ['parella'],
      related: ['turin'],
    },
    stop13: {
      related: ['parella', 'turin'],
    },
    statuto: {
      mentions: ['turin'],
      related: ['quartiersTurin'],
    },
    consolata: {
      mentions: ['pf-consolata'],
      related: ['vieTurinoise'],
    },
    quadrilatero: {
      mentions: ['baladesTurin', 'quartiersTurin'],
    },
    borgodora: {
      mentions: ['vieTurinoise', 'pf-borgodora'],
      note: 'Pour chiner, repérez les rues autour de Via Borgo Dora. Le Balôn du samedi et le Gran Balôn n’ont pas le même calendrier.',
    },
    castello: {
      mentions: ['baladesTurin', 'pf-castello'],
      note: 'En faisant le tour du Palazzo Madama, cherchez le côté qui ressemble encore à un château.',
    },
    subalpina: {
      mentions: ['baladesTurin', 'pf-subalpina'],
      note: 'Levez les yeux vers la charpente métallique. La galerie relie la Piazza Castello à la Piazza Carlo Alberto.',
    },
    carignano: {
      mentions: ['pf-carignano'],
      related: ['turin'],
    },
    sancarlo: {
      mentions: ['gv-sancarlo', 'pf-sancarlo'],
    },
    viapo: {
      mentions: ['abriTurin', 'pf-viapo'],
      note: 'Suivez les arcades jusqu’à la Piazza Vittorio Veneto. De l’autre côté du pont, vous verrez la Gran Madre.',
    },
    vanchiglia: {
      mentions: ['vieTurinoise', 'quartiersTurin'],
      note: 'Pour une pause dans le quartier étudiant, rejoignez la Piazza Santa Giulia par la Via Santa Giulia.',
    },
    'san-salvario': {
      mentions: ['vieTurinoise', 'quartiersTurin'],
    },
    vittorio: {
      mentions: ['vieTurinoise', 'circuitsTurin'],
    },
    granmadre: {
      mentions: ['circuitsTurin'],
      related: ['vieTurinoise'],
    },
    monte: {
      mentions: ['vieTurinoise', 'pf-monte'],
      note: 'Pour la photo, cherchez la flèche de la Mole Antonelliana devant la ligne des Alpes.',
    },
    tesoriera: {
      mentions: ['torino-tesoriera'],
      related: ['vertTurin'],
    },
    pellerina: {
      mentions: ['pf-pellerina'],
      related: ['baladesTurin'],
    },
    dora: {
      related: ['baladesTurin', 'vertTurin'],
    },
    valentino: {
      mentions: ['gv-valentino', 'pf-valentino'],
    },
    giardini: {
      mentions: ['familleTurin', 'palaisTurin'],
      note: 'Pour une pause après les salles du palais, rejoignez les jardins à l’arrière du bâtiment.',
    },
    cavalieri: {
      mentions: ['torino-cavalieri'],
      related: ['baladesTurin'],
    },
    europa: {
      mentions: ['visitesTurin', 'torino-europa'],
    },
    solferino: {
      related: ['abriTurin', 'visitesTurin'],
    },
    luci: {
      mentions: ['saisonsTurin', 'pf-luci'],
    },
    venaria: {
      mentions: ['gv-venaria', 'pf-venaria'],
    },
    reali: {
      mentions: ['gv-reali', 'pf-reali'],
    },
    madama: {
      mentions: ['gv-madama', 'pf-madama'],
      note: 'Comparez les tours médiévales et la façade baroque. À l’intérieur, cherchez le grand escalier de pierre.',
    },
    cinema: {
      mentions: ['gv-cinema', 'pf-cinema'],
    },
    egizio: {
      mentions: ['gv-egizio', 'pf-egizio'],
    },
    lavazza: {
      mentions: ['gv-lavazza', 'pf-lavazza'],
    },
    mauto: {
      mentions: ['gv-mauto', 'pf-mauto'],
    },
    agnelli: {
      mentions: ['pf-agnelli'],
      related: ['museesTurin'],
      note: 'Sur le toit du Lingotto, essayez de reconnaître les virages de l’ancienne piste d’essai Fiat.',
    },
    mao: {
      mentions: ['museesTurin'],
      related: ['visitesTurin'],
    },
    gam: {
      mentions: ['museesTurin'],
      related: ['visitesTurin'],
    },
    juve: {
      mentions: ['gv-juve', 'pf-juve'],
    },
    risorg: {
      mentions: ['pf-risorg'],
      related: ['museesTurin'],
    },
    idem: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    mezzaluna: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    dume: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    lapin: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    pizzalandia: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    bufala: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    karma: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    orto: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    solfrest: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    bicerin: {
      mentions: ['vieTurinoise', 'pf-bicerin'],
      note: 'Si les tables sont prises, faites un tour au sanctuaire de la Consolata, juste en face, avant de revenir.',
    },
    gobino: {
      mentions: ['souvenirsTurin', 'pf-gobino'],
      note: 'Pour comparer les saveurs, prenez quelques gianduiotti à l’unité et goûtez-les du plus doux au plus corsé.',
    },
    mulassano: {
      mentions: ['sortiesTurin', 'pf-mulassano'],
      note: 'Regardez les détails du décor Art nouveau pendant la préparation de votre tramezzino.',
    },
    ghigo: {
      related: ['sortiesTurin', 'pf-viapo'],
    },
    marchetti: {
      related: ['glacier', 'vieTurinoise'],
      note: 'La fiche du Petit Futé concerne la boutique de Piazza C.L.N. L’étape du parcours reste celle de Via Po.',
    },
    orso: {
      related: ['vieTurinoise', 'chocolatTurin'],
    },
    milan: {
      mentions: ['milan', 'itineraireMilan'],
    },
    duomo: {
      mentions: ['gv-duomo', 'pf-duomo'],
    },
    'galleria-m': {
      mentions: ['gv-galleria-m', 'pf-galleria-m'],
    },
    brera: {
      mentions: ['gv-brera', 'quartiersMilan'],
      note: 'Pour les galeries et les antiquaires, glissez la Via Fiori Chiari dans votre promenade.',
    },
    cenacolo: {
      mentions: ['gv-cenacolo', 'pf-cenacolo'],
    },
    leonardo3: {
      mentions: ['museesMilan'],
      related: ['itineraireMilan'],
      note: 'L’article distingue les maquettes de Leonardo3 et les collections du musée des Sciences de Via San Vittore.',
    },
    scala: {
      mentions: ['gv-scala', 'pf-scala'],
    },
    sforza: {
      mentions: ['gv-sforza', 'pf-sforza'],
    },
    navigli: {
      mentions: ['gv-navigli', 'pf-navigli'],
    },
    bard: {
      mentions: ['gv-bard', 'pf-bard'],
    },
    aoste: {
      mentions: ['vallee', 'pf-aoste'],
    },
    theatre: {
      mentions: ['aosteAntique', 'visitesAoste'],
    },
    porta: {
      mentions: ['aosteAntique', 'pf-porta'],
      note: 'Prolongez la promenade romaine vers le théâtre, à quelques pas de la porte.',
    },
    chanoux: {
      mentions: ['traditionsAoste', 'noelAoste'],
    },
    'aosta-cat': {
      mentions: ['vallee', 'pf-aosta-cat'],
    },
    pila: {
      mentions: ['hiverAoste', 'vda-pila'],
    },
    panxfocaccia: {
      related: ['parella', 'cuisineTurin'],
    },
    capello: {
      mentions: ['rosso-capello'],
      related: ['cuisineTurin'],
    },
    levain: {
      related: ['parella', 'cuisineTurin'],
    },
    voglia: {
      related: ['abriTurin', 'pf-viapo'],
    },
    abrate: {
      related: ['sortiesTurin', 'pf-viapo'],
    },
    fiorio: {
      mentions: ['sortiesTurin', 'pf-fiorio'],
    },
    baratti: {
      mentions: ['abriTurin', 'pf-baratti'],
      note: 'Pour un souvenir à partager, demandez des gianduiotti au chocolat et à la noisette du Piémont.',
    },
    cabaret: {
      related: ['cuisineTurin', 'chocolatTurin'],
    },
    agiordano: {
      mentions: ['chocolatTurin', 'torino-agiordano'],
    },
    croci: {
      related: ['souvenirsTurin', 'chocolatTurin'],
    },
    laperla: {
      related: ['perla', 'chocolatTurin'],
    },
    olsen: {
      mentions: ['pf-olsen'],
      related: ['cuisineTurin'],
    },
    acino: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    aldente: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    tabui: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    piolacelso: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    caffeuniv: {
      related: ['vieTurinoise', 'chocolatTurin'],
    },
    bistroturin: {
      related: ['cuisineTurin', 'pf-viapo'],
    },
    mercatocentrale: {
      mentions: ['familleTurin'],
      related: ['pf-portapalazzo'],
      note: 'Si chacun a envie d’un plat différent, faites d’abord le tour des comptoirs avant de choisir.',
    },
    portapalazzo: {
      mentions: ['baladesTurin', 'pf-portapalazzo'],
    },
    mercurio: {
      related: ['abriTurin', 'pf-viapo'],
    },
    bussola: {
      related: ['abriTurin', 'pf-viapo'],
    },
    luxemburg: {
      mentions: ['pf-luxemburg'],
      related: ['souvenirsTurin'],
    },
    fagnola: {
      related: ['souvenirsTurin', 'artisanatTurin'],
    },
    baobab: {
      related: ['souvenirsTurin', 'artisanatTurin'],
    },
    creativity: {
      mentions: ['torino-creativity'],
      related: ['souvenirsTurin'],
    },
    retrobottega: {
      related: ['souvenirsTurin', 'artisanatTurin'],
    },
    jogaglass: {
      related: ['souvenirsTurin', 'artisanatTurin'],
    },
    magnacarta: {
      related: ['souvenirsTurin', 'artisanatTurin'],
    },
    sanemporium: {
      mentions: ['torino-sanemporium'],
      related: ['vieTurinoise'],
    },
    musy: {
      related: ['abriTurin', 'pf-viapo'],
    },
    debbies: {
      related: ['vieMilanaise', 'cuisineMilan'],
    },
    princi: {
      mentions: ['pf-princi'],
      related: ['vieMilanaise'],
    },
    vergani: {
      related: ['souvenirsMilan', 'cuisineMilan'],
    },
    marchesi: {
      mentions: ['souvenirsMilan', 'pf-marchesi'],
      note: 'Pour voir la galerie d’en haut, demandez une table près des fenêtres.',
    },
    vecchiaguardia: {
      related: ['tablesMilan', 'cuisineMilan'],
    },
    trippa: {
      mentions: ['vieMilanaise', 'michelin-trippa'],
    },
    peck: {
      mentions: ['souvenirsMilan', 'pf-peck'],
      note: 'Pour rapporter de quoi cuisiner un risotto milanais, cherchez du riz Carnaroli et du safran.',
    },
    galli: {
      related: ['chataignes', 'souvenirsMilan'],
      note: 'Le Petit Futé présente la boutique de Corso di Porta Romana. L’étape du parcours est celle de Via Victor Hugo.',
    },
    fornace: {
      related: ['souvenirsMilan', 'artisanatMilan'],
    },
    marcheduomo: {
      related: ['souvenirsMilan', 'itineraireMilan'],
    },
    nando: {
      mentions: ['pf-nando', 'michelin-nando'],
    },
    artisanat_aoste: {
      mentions: ['pf-artisanat_aoste', 'artisana-artisanat_aoste'],
      note: 'Le Petit Futé indique encore le n° 11. Depuis mai 2025, la boutique se trouve aux n° 37 et 39 de la place Chanoux.',
    },
    desantis: {
      related: ['traditionsAoste', 'saveursAoste'],
    },
    'presepi-aosta': {
      related: ['traditionsAoste', 'noelAoste'],
    },
    vitel: {
      mentions: ['pf-vitel'],
      related: ['cuisineTurin'],
    },
    scannabue: {
      mentions: ['pf-scannabue'],
      related: ['vieTurinoise'],
    },
    valenza: {
      related: ['vieTurinoise', 'pf-borgodora'],
    },
    perino: {
      mentions: ['rosso-perino'],
      related: ['cuisineTurin'],
    },
    focaccia: {
      related: ['cuisineTurin', 'tableTurin'],
    },
    caffesancarlo: {
      mentions: ['abriTurin', 'pf-caffesancarlo'],
    },
    chocostory: {
      mentions: ['torino-chocostory'],
      related: ['chocolatTurin'],
    },
    micca: {
      mentions: ['torino-micca'],
      related: ['visitesTurin'],
    },
    gdit: {
      mentions: ['torino-gdit'],
      related: ['gv-sancarlo'],
    },
    maca: {
      mentions: ['torino-maca'],
      related: ['museesTurin'],
    },
    luini: {
      mentions: ['pf-luini'],
      related: ['gratuitMilan'],
    },
    riso: {
      related: ['tablesMilan', 'cuisineMilan'],
    },
    brunello: {
      related: ['vieMilanaise', 'cuisineMilan'],
    },
    milanese: {
      mentions: ['pf-milanese'],
      related: ['tablesMilan'],
    },
    longoni: {
      mentions: ['pf-longoni'],
      related: ['vieMilanaise'],
    },
    pave: {
      mentions: ['pf-pave'],
      related: ['vieMilanaise'],
      note: 'En période de fêtes, profitez du petit déjeuner pour goûter le panettone de la maison.',
    },
    pattini: {
      mentions: ['pf-pattini'],
      related: ['vieMilanaise'],
    },
    orsonero: {
      mentions: ['rosso-orsonero'],
      related: ['vieMilanaise'],
    },
    cafezal: {
      related: ['gv-brera', 'cuisineMilan'],
    },
    cucchi: {
      mentions: ['pf-cucchi'],
      related: ['vieMilanaise'],
    },
    cova: {
      mentions: ['pf-cova'],
      related: ['vieMilanaise'],
    },
    bonvini: {
      related: ['souvenirsMilan', 'artisanatMilan'],
    },
    pettinaroli: {
      mentions: ['pf-pettinaroli'],
      related: ['souvenirsMilan'],
    },
    paravicini: {
      mentions: ['design-paravicini'],
      related: ['souvenirsMilan'],
    },
    brerart: {
      mentions: ['gv-brerart', 'pf-brerart'],
      note: 'Devant le Christ mort de Mantegna, observez comment le peintre donne de la profondeur au corps vu depuis les pieds.',
    },
    scienza: {
      mentions: ['gv-scienza', 'itineraireMilan'],
    },
    novecento: {
      mentions: ['gv-novecento', 'pf-novecento'],
    },
    sansiro: {
      mentions: ['gv-sansiro', 'pf-sansiro'],
    },
    sempione: {
      mentions: ['gv-sempione', 'pf-sempione'],
    },
    oca: {
      mentions: ['vda-oca'],
      related: ['traditionsAoste'],
    },
    aldenteao: {
      mentions: ['vda-aldenteao'],
      related: ['traditionsAoste'],
    },
    bottegaccia: {
      mentions: ['pf-bottegaccia'],
      related: ['saveursAoste'],
    },
    petite: {
      related: ['aosteAntique', 'traditionsAoste'],
    },
    croissant: {
      related: ['traditionsAoste', 'saveursAoste'],
    },
    bovio: {
      related: ['aosteAntique', 'chanoux'],
    },
    nazionale: {
      mentions: ['michelin-nazionale'],
      related: ['chanoux'],
      note: 'Le Guide Michelin présente le restaurant gastronomique. Pour un café ou une pâtisserie, consultez aussi le site de la maison.',
    },
    delaplace: {
      related: ['aosteAntique', 'chanoux'],
    },
    boschetto: {
      related: ['traditionsAoste', 'saveursAoste'],
    },
    cripto: {
      mentions: ['pf-cripto'],
      related: ['aosteAntique'],
      note: 'À proximité de la cathédrale, la visite se poursuit sous terre, le long des galeries voûtées.',
    },
    megamuseo: {
      mentions: ['pf-megamuseo'],
      related: ['aosteAntique'],
    },
    orsoao: {
      mentions: ['pf-orsoao'],
      related: ['vallee'],
      note: 'Dans le cloître, cherchez un animal sculpté sur les chapiteaux. Chacun a son propre décor.',
    },
    arco: {
      mentions: ['aosteAntique', 'pf-arco'],
      note: 'Depuis l’arc, suivez la Via Sant’Anselmo pour poursuivre la balade jusqu’à la Porte Prétorienne.',
    },
  },
};
