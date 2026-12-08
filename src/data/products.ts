import { Product } from '../types';

export const JEWELRY_IMAGES = {
  cuffOcean: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.18_a62f52a2.jpeg',
  earringCurve: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.19_019700bc.jpeg',
  earringPyramid: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.17_14f95c28.jpeg',
  earcuffSun: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.12_7bb81760.jpeg',
  earringArcs: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.12__1__4c99bf58.jpeg',
  torqueInfinity: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.16_b11437e9.jpeg',
  earringTigereye: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.12__2__d50fdb49.jpeg',
  torqueSovereign: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.56.12__3__e04c7c37.jpeg',
} as const;

export const INITIAL_PRODUCTS: Product[] = [
  // 1. COLLIER TORQUE SOUVERAINE D'OR (Pièce Maîtresse Hero + 3D)
  {
    id: 'lum-bij-01',
    slug: 'collier-torque-souveraine-dor',
    name: "Collier Torque Souveraine d'Or",
    subtitle: 'Médaillon Afrique Martelé & Cauris Naturels — Plaqué Or 24K',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 1890,
    originalPriceMAD: 2250,
    rating: 4.98,
    reviewsCount: 164,
    image: JEWELRY_IMAGES.torqueSovereign,
    galleryImages: [
      JEWELRY_IMAGES.torqueSovereign,
      JEWELRY_IMAGES.torqueInfinity,
      JEWELRY_IMAGES.cuffOcean,
    ],
    description:
      "Une pièce maîtresse sculpturale célébrant le patrimoine et l'élégance contemporaine. Façonné à la main sur un jonc rigide souple, ce torque dévoile un médaillon Afrique martelé au marteau d'orfèvre, bordé de véritables cauris naturels sertis à la main.",
    details: {
      origin: 'Atelier Lumière · Casablanca & Dakar',
      composition: 'Laiton noble doré à l’or fin 24 carats (3 microns), cauris sélectionnés.',
      dimensions: 'Diamètre intérieur 13,5 cm · Médaillon 6,5 cm · Poids 68 g',
      careInstructions: 'Essuyer délicatement avec la chamoisine fournie. Éviter l’humidité prolongée et les produits cosmétiques.',
    },
    variants: [
      { id: 'v-or24k', name: 'Or Jaune 24K Satiné', type: 'finish', value: 'Or 24K' },
      { id: 'v-or24k-poli', name: 'Or Miroir Impérial', type: 'finish', value: 'Or Miroir', priceModifierMAD: 180 },
    ],
    inStock: true,
    stockCount: 18,
    isFeatured: true,
    isNew: true,
    has3DModel: true,
    modelType: 'torque',
    tags: ['Signature', 'Fait Main', 'Or 24K', 'Cauris'],
  },

  // 2. MANCHETTE SPIRALE TERRE MÈRE
  {
    id: 'lum-bij-02',
    slug: 'manchette-spirale-terre-mere',
    name: 'Manchette Spirale Terre Mère',
    subtitle: 'Double Jonc Enroulé Afrique & Deux Cauris Sculptés',
    category: 'bracelets',
    categoryLabel: 'Manchettes & Bracelets',
    priceMAD: 1590,
    originalPriceMAD: 1890,
    rating: 4.96,
    reviewsCount: 132,
    image: JEWELRY_IMAGES.cuffOcean,
    galleryImages: [
      JEWELRY_IMAGES.cuffOcean,
      JEWELRY_IMAGES.torqueSovereign,
      JEWELRY_IMAGES.earringTigereye,
    ],
    description:
      "Inspirée par la houle dorée de l'Atlantique, cette manchette haute enveloppe l'avant-bras d'une double spirale fluide en laiton doré. Deux silhouettes du continent et deux cauris sculptés dans le métal ponctuent ce bijou solaire.",
    details: {
      origin: 'Atelier Lumière · Essaouira & Abidjan',
      composition: 'Bronze d’art et plaquage or fin 24K haute tenue.',
      dimensions: 'Hauteur 11 cm · Taille réglable par légère pression',
      careInstructions: 'Résiste à l’air marin, rincer à l’eau claire après baignade et sécher au chiffon doux.',
    },
    variants: [
      { id: 'v-m-ajust', name: 'Taille M Ajustable (Standard)', type: 'size', value: 'Ajustable M' },
      { id: 'v-l-ajust', name: 'Taille L Enveloppante', type: 'size', value: 'Ajustable L' },
    ],
    inStock: true,
    stockCount: 24,
    isFeatured: true,
    isNew: true,
    has3DModel: true,
    modelType: 'jewelry',
    tags: ['Best-seller', 'Solaire', 'Manchette'],
  },

  // 3. BOUCLES HORIZONS & ŒIL DE TIGRE
  {
    id: 'lum-bij-03',
    slug: 'boucles-horizons-oeil-de-tigre',
    name: 'Boucles Horizons & Œil de Tigre',
    subtitle: 'Pendentif Afrique Texturé & Pierre Naturelle Mobile',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 940,
    rating: 4.95,
    reviewsCount: 98,
    image: JEWELRY_IMAGES.earringTigereye,
    galleryImages: [
      JEWELRY_IMAGES.earringTigereye,
      JEWELRY_IMAGES.earringPyramid,
      JEWELRY_IMAGES.earringCurve,
    ],
    description:
      "Le contraste magnétique entre la texture ciselée à la main du médaillon Afrique et un anneau épuré accueillant une perle d'Œil de Tigre véritable. Chaque mouvement capte une lueur ambrée hypnotique.",
    details: {
      origin: 'Atelier Lumière · Marrakech',
      composition: 'Laiton doré 24K, crochets hypoallergéniques en or vermeil, pierre Œil de Tigre 8 mm.',
      dimensions: 'Hauteur totale 8,2 cm · Poids 9 g par boucle',
    },
    variants: [
      { id: 'v-oeil-tigre', name: 'Œil de Tigre Ambré', type: 'color', value: 'Œil de Tigre' },
      { id: 'v-onyx-noir', name: 'Onyx Noir Profond', type: 'color', value: 'Onyx Noir' },
    ],
    inStock: true,
    stockCount: 31,
    isFeatured: true,
    has3DModel: true,
    modelType: 'earring',
    tags: ['Pierre Naturelle', 'Légère', 'Éditorial'],
  },

  // 4. BOUCLES ONDES D'OR SCULPTURALES
  {
    id: 'lum-bij-04',
    slug: 'boucles-ondes-dor-sculpturales',
    name: "Boucles Ondes d'Or Sculpturales",
    subtitle: 'Ligne Organique Continue en Fil Martelé',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 870,
    rating: 4.92,
    reviewsCount: 84,
    image: JEWELRY_IMAGES.earringCurve,
    galleryImages: [
      JEWELRY_IMAGES.earringCurve,
      JEWELRY_IMAGES.earcuffSun,
    ],
    description:
      "Un trait de crayon dessiné dans l'air et figé en or massif. Cette boucle architecturale encadre le port de tête avec une fluidité calligraphique tout en conservant une légèreté plume remarquable.",
    details: {
      origin: 'Paris & Casablanca',
      composition: 'Fil d’orfèvre section carrée doré à l’or fin 18 carats.',
      dimensions: 'Hauteur 9 cm · Largeur 5,2 cm · Poids 7,5 g',
    },
    variants: [
      { id: 'v-ondes-or', name: 'Or Brossé Artistique', type: 'finish', value: 'Or Brossé' },
      { id: 'v-ondes-miroir', name: 'Or Poli Miroir', type: 'finish', value: 'Or Miroir' },
    ],
    inStock: true,
    stockCount: 22,
    isFeatured: true,
    has3DModel: true,
    modelType: 'earring',
    tags: ['Minimaliste', 'Sculptural'],
  },

  // 5. COLLIER TORQUE NŒUD INFINI & CAURI
  {
    id: 'lum-bij-05',
    slug: 'collier-torque-noeud-infini-cauri',
    name: 'Collier Torque Nœud Infini & Cauri',
    subtitle: 'Entrelacs Doré & Coquillage Cauri Bicolore Naturel',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 1850,
    originalPriceMAD: 2150,
    rating: 4.99,
    reviewsCount: 117,
    image: JEWELRY_IMAGES.torqueInfinity,
    galleryImages: [
      JEWELRY_IMAGES.torqueInfinity,
      JEWELRY_IMAGES.torqueSovereign,
    ],
    description:
      "Symbole d'éternité et d'abondance, ce torque rigide suspend un entrelacs en huit infini dans lequel s'enchâsse un véritable cauri aux nuances brun doré et ivoire. Livré sur son buste de présentation en velours cramoisi.",
    details: {
      origin: 'Atelier Lumière · Casablanca',
      composition: 'Laiton plein doré 24 carats, véritable cauri naturel vernis à la main.',
      dimensions: 'Diamètre tour de cou 13 cm · Pendentif 7,8 cm',
    },
    variants: [
      { id: 'v-inf-or', name: 'Or & Cauri Naturel', type: 'finish', value: 'Cauri Naturel' },
      { id: 'v-inf-ivory', name: 'Or & Cauri Blanc Nacré', type: 'finish', value: 'Cauri Ivoire' },
    ],
    inStock: true,
    stockCount: 15,
    isFeatured: true,
    isNew: true,
    has3DModel: true,
    modelType: 'torque',
    tags: ['Haute Joaillerie', 'Cauri', 'Pièce Forte'],
  },

  // 6. BIJOU D'OREILLE RAYONS SOLAIRES
  {
    id: 'lum-bij-06',
    slug: 'bijou-doreille-rayons-solaires',
    name: "Bijou d'Oreille Rayons Solaires",
    subtitle: 'Ear-Cuff Architectural à Tiges Radiales',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 790,
    rating: 4.91,
    reviewsCount: 73,
    image: JEWELRY_IMAGES.earcuffSun,
    galleryImages: [
      JEWELRY_IMAGES.earcuffSun,
      JEWELRY_IMAGES.earringCurve,
    ],
    description:
      "S'épousant sur toute la courbe de l'oreille grâce à un maintien ergonomique sans perçage supplémentaire, ce bijou rayonne de neuf tiges dorées terminées par de fines perles de lumière.",
    details: {
      origin: 'Atelier Lumière · Marrakech',
      composition: 'Vermeil or rose doré 18K sur argent recyclé.',
      dimensions: 'Hauteur totale 8,5 cm · Côté gauche ou droit',
    },
    variants: [
      { id: 'v-rayons-gauche', name: 'Oreille Gauche', type: 'size', value: 'Gauche' },
      { id: 'v-rayons-droit', name: 'Oreille Droite', type: 'size', value: 'Droite' },
      { id: 'v-ear-paire', name: 'Paire Complète (Gauche + Droite)', type: 'size', value: 'Paire', priceModifierMAD: 550 },
    ],
    inStock: true,
    stockCount: 27,
    isFeatured: true,
    has3DModel: true,
    modelType: 'earring',
    tags: ['Sans Perçage', 'Avant-Garde', 'Solaire'],
  },

  // 7. CRÉOLES PYRAMIDE AFRIQUE AJOURÉE
  {
    id: 'lum-bij-07',
    slug: 'creoles-pyramide-afrique-ajouree',
    name: 'Créoles Pyramide Afrique Ajourée',
    subtitle: 'Cadre Triangulaire Géométrique en Laiton Poli',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 760,
    rating: 4.89,
    reviewsCount: 64,
    image: JEWELRY_IMAGES.earringPyramid,
    galleryImages: [
      JEWELRY_IMAGES.earringPyramid,
      JEWELRY_IMAGES.earringTigereye,
    ],
    description:
      "La rencontre pure entre géométrie sacrée et silhouette identitaire. Un triangle ouvert suspend en son centre la carte ajourée du continent africain, offrant un port aérien pour le quotidien comme pour le soir.",
    details: {
      origin: 'Atelier Lumière · Rabat',
      composition: 'Laiton doré à l’or fin 24 carats, tige en acier chirurgical doré.',
      dimensions: 'Côté triangle 5,5 cm · Poids 6 g par boucle',
    },
    variants: [
      { id: 'v-pyr-m', name: 'Format Classique 5,5 cm', type: 'size', value: '5,5 cm' },
      { id: 'v-pyr-s', name: 'Format Discret 4 cm', type: 'size', value: '4 cm' },
    ],
    inStock: true,
    stockCount: 35,
    has3DModel: true,
    modelType: 'earring',
    tags: ['Géométrique', 'Léger', 'Quotidien'],
  },

  // 8. BOUCLES ARCS & ÉMAIL CORAIL
  {
    id: 'lum-bij-08',
    slug: 'boucles-arcs-email-corail',
    name: 'Boucles Arcs & Émail Corail',
    subtitle: 'Triple Arceau Doré & Pendentif Émaillé Rouge & Or',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 890,
    rating: 4.94,
    reviewsCount: 59,
    image: JEWELRY_IMAGES.earringArcs,
    galleryImages: [
      JEWELRY_IMAGES.earringArcs,
      JEWELRY_IMAGES.torqueInfinity,
    ],
    description:
      "Trois ondes concentriques telles des ondes sonores couronnent un médaillon peint à la main d'un émail corail flamboyant moucheté de feuille d'or.",
    details: {
      origin: 'Fès & Casablanca',
      composition: 'Laiton doré 24K, émail grand feu artisanal et paillettes d’or.',
      dimensions: 'Longueur totale 7,4 cm · Poids 8 g',
    },
    variants: [
      { id: 'v-email-rouge', name: 'Émail Rouge Corail & Or', type: 'color', value: 'Corail & Or' },
      { id: 'v-email-emeraude', name: 'Émail Vert Émeraude & Or', type: 'color', value: 'Émeraude & Or' },
    ],
    inStock: true,
    stockCount: 19,
    isNew: true,
    has3DModel: true,
    modelType: 'earring',
    tags: ['Émail d’Art', 'Couleur', 'Soirée'],
  },

  // 9. PARURE IMPÉRIALE SOUVERAINE (TORQUE + MANCHETTE)
  {
    id: 'lum-bij-09',
    slug: 'parure-imperiale-souveraine',
    name: 'Parure Impériale Souveraine',
    subtitle: 'Coffret Duo : Collier Torque Souveraine & Créoles Pyramide',
    category: 'parures',
    categoryLabel: "Parures d'Apparat",
    priceMAD: 2590,
    originalPriceMAD: 2950,
    rating: 4.99,
    reviewsCount: 82,
    image: JEWELRY_IMAGES.torqueSovereign,
    galleryImages: [
      JEWELRY_IMAGES.torqueSovereign,
      JEWELRY_IMAGES.earringPyramid,
      JEWELRY_IMAGES.cuffOcean,
    ],
    description:
      "L'ensemble cérémoniel par excellence de la Maison Lumière. Réunit notre Collier Torque Souveraine d'Or et les Créoles Pyramide dans un coffret écrin en velours noir gainé d'or.",
    details: {
      origin: 'Casablanca · Édition Prestige',
      composition: 'Ensemble complet plaqué or 24 carats & cauris véritables.',
      dimensions: 'Coffret prestige 26 x 22 x 6 cm avec certificat numéroté',
    },
    variants: [
      { id: 'v-parure-or', name: 'Finition Or Satiné + Écrin Velours', type: 'finish', value: 'Or Satiné' },
      { id: 'v-parure-miroir', name: 'Finition Or Miroir + Écrin Rouge', type: 'finish', value: 'Or Miroir', priceModifierMAD: 200 },
    ],
    inStock: true,
    stockCount: 11,
    isFeatured: true,
    has3DModel: true,
    modelType: 'torque',
    tags: ['Parure', 'Cérémonie', 'Cadeau Prestige'],
  },

  // 10. PARURE OCÉAN TERRE MÈRE (MANCHETTE + BOUCLES)
  {
    id: 'lum-bij-10',
    slug: 'parure-ocean-terre-mere',
    name: 'Parure Océan Terre Mère',
    subtitle: 'Manchette Spirale Cauris & Boucles Horizons Œil de Tigre',
    category: 'parures',
    categoryLabel: "Parures d'Apparat",
    priceMAD: 1950,
    originalPriceMAD: 2530,
    rating: 4.97,
    reviewsCount: 68,
    image: JEWELRY_IMAGES.cuffOcean,
    galleryImages: [
      JEWELRY_IMAGES.cuffOcean,
      JEWELRY_IMAGES.earringTigereye,
    ],
    description:
      "Un dialogue parfait entre la force sculpturale de la Manchette Terre Mère et le balancement minéral des Boucles Horizons. L'alliance ultime de l'or solaire et de l'œil de tigre.",
    details: {
      origin: 'Essaouira & Marrakech',
      composition: 'Bronze doré 24 carats, cauris ciselés, œil de tigre naturel.',
      dimensions: 'Manchette taille ajustable + Paire de boucles 8,2 cm',
    },
    variants: [
      { id: 'v-par-oc-std', name: 'Ensemble Standard (Manchette M)', type: 'size', value: 'Standard M' },
      { id: 'v-par-oc-l', name: 'Ensemble Grand Poignet (Manchette L)', type: 'size', value: 'Large L' },
    ],
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    has3DModel: true,
    modelType: 'jewelry',
    tags: ['Économie 20%', 'Duo Solaire'],
  },

  // 11. BAGUE CHEVALIÈRE AFRIQUE MARTELÉE
  {
    id: 'lum-bij-11',
    slug: 'bague-chevaliere-afrique-martelee',
    name: 'Bague Chevalière Afrique Martelée',
    subtitle: 'Anneau Ouvert Or 24K à Texture Organique',
    category: 'bagues',
    categoryLabel: 'Bagues Sculptées',
    priceMAD: 690,
    rating: 4.90,
    reviewsCount: 54,
    image: JEWELRY_IMAGES.earringTigereye,
    galleryImages: [
      JEWELRY_IMAGES.earringTigereye,
      JEWELRY_IMAGES.torqueSovereign,
    ],
    description:
      "Reprenant l'exact relief martelé au marteau d'orfèvre du pendentif Horizons, cette bague chevalière s'adapte à tous les doigts avec présence et caractère.",
    details: {
      origin: 'Atelier Lumière · Casablanca',
      composition: 'Laiton massif doré 24K (5 microns haute résistance).',
      dimensions: 'Plateau 2,2 cm · Anneau ajustable du 50 au 60',
    },
    variants: [
      { id: 'v-bag-52-56', name: 'Tailles 52 à 56 (Ajustable)', type: 'size', value: '52–56' },
      { id: 'v-bag-57-62', name: 'Tailles 57 à 62 (Ajustable)', type: 'size', value: '57–62' },
    ],
    inStock: true,
    stockCount: 28,
    tags: ['Ajustable', 'Mixte'],
  },

  // 12. BAGUE SPIRALE CAURI DORÉ
  {
    id: 'lum-bij-12',
    slug: 'bague-spirale-cauri-dore',
    name: 'Bague Spirale Cauri Doré',
    subtitle: 'Double Tour Fil d’Or & Coquillage Cauri Sculpté',
    category: 'bagues',
    categoryLabel: 'Bagues Sculptées',
    priceMAD: 640,
    rating: 4.88,
    reviewsCount: 47,
    image: JEWELRY_IMAGES.cuffOcean,
    galleryImages: [
      JEWELRY_IMAGES.cuffOcean,
      JEWELRY_IMAGES.torqueInfinity,
    ],
    description:
      "La petite sœur joaillière de la Manchette Terre Mère. Deux tours fins viennent encadrer un minuscule cauri moulé sur nature en or jaune brillant.",
    details: {
      origin: 'Essaouira',
      composition: 'Vermeil or 18K sur base argent.',
      dimensions: 'Hauteur sur doigt 1,8 cm',
    },
    variants: [
      { id: 'v-bc-std', name: 'Taille S/M (50–54)', type: 'size', value: 'S/M' },
      { id: 'v-bc-l', name: 'Taille M/L (55–60)', type: 'size', value: 'M/L' },
    ],
    inStock: true,
    stockCount: 25,
    tags: ['Finesse', 'Cauri'],
  },

  // 13. BAGUE ONDE CONTINUE
  {
    id: 'lum-bij-13',
    slug: 'bague-onde-continue',
    name: 'Bague Onde Continue',
    subtitle: 'Fil Sculptural Deux Doigts Plaqué Or',
    category: 'bagues',
    categoryLabel: 'Bagues Sculptées',
    priceMAD: 720,
    rating: 4.93,
    reviewsCount: 39,
    image: JEWELRY_IMAGES.earringCurve,
    galleryImages: [
      JEWELRY_IMAGES.earringCurve,
      JEWELRY_IMAGES.earcuffSun,
    ],
    description:
      "Une courbe ruban aérienne qui ondule entre l'index et le majeur comme un bijou de main sculptural. Chaque courbe reflète la lumière sous un angle différent.",
    details: {
      origin: 'Paris & Marrakech',
      composition: 'Laiton poli miroir baigné dans l’or 24 carats.',
      dimensions: 'Largeur 3,4 cm · Épaisseur fil 2,5 mm',
    },
    variants: [
      { id: 'v-bo-m', name: 'Taille Standard (54)', type: 'size', value: '54' },
      { id: 'v-bo-l', name: 'Taille Grande (58)', type: 'size', value: '58' },
    ],
    inStock: true,
    stockCount: 16,
    isNew: true,
    tags: ['Contemporain', 'Deux Doigts'],
  },

  // 14. BAGUE COURONNE SOLAIRE
  {
    id: 'lum-bij-14',
    slug: 'bague-couronne-solaire',
    name: 'Bague Couronne Solaire',
    subtitle: 'Tiges Radiales Serties de Micro-Perles d’Or',
    category: 'bagues',
    categoryLabel: 'Bagues Sculptées',
    priceMAD: 680,
    rating: 4.87,
    reviewsCount: 44,
    image: JEWELRY_IMAGES.earcuffSun,
    galleryImages: [JEWELRY_IMAGES.earcuffSun],
    description:
      "Inspirée par le bijou d'oreille Rayons Solaires, cette bague déploie sept rayons graphiques autour d'un anneau ouvert d'une finesse absolue.",
    details: {
      origin: 'Marrakech',
      composition: 'Or fin 18 carats sur laiton de joaillerie.',
      dimensions: 'Envergure 2,4 cm',
    },
    variants: [
      { id: 'v-bcs-std', name: 'Ajustable 52–58', type: 'size', value: '52–58' },
    ],
    inStock: true,
    stockCount: 21,
    tags: ['Solaire', 'Fin'],
  },

  // 15. BRACELET JONC INFINTÉ & CAURI
  {
    id: 'lum-bij-15',
    slug: 'bracelet-jonc-infini-cauri',
    name: 'Bracelet Jonc Infini & Cauri',
    subtitle: 'Jonc Ouvert Rigide avec Fermoir Nœud Central',
    category: 'bracelets',
    categoryLabel: 'Manchettes & Bracelets',
    priceMAD: 1120,
    rating: 4.95,
    reviewsCount: 77,
    image: JEWELRY_IMAGES.torqueInfinity,
    galleryImages: [
      JEWELRY_IMAGES.torqueInfinity,
      JEWELRY_IMAGES.cuffOcean,
    ],
    description:
      "La déclinaison poignet du célèbre Collier Nœud Infini. Un jonc épuré qui s'ouvre d'un geste subtil et met en scène le nœud en huit et son cauri naturel au centre du poignet.",
    details: {
      origin: 'Casablanca',
      composition: 'Laiton doré 24K & cauri poli à la cire naturelle.',
      dimensions: 'Tour intérieur 16,5 cm (ajustable)',
    },
    variants: [
      { id: 'v-ji-s', name: 'Poignet Fin (15–16 cm)', type: 'size', value: 'S' },
      { id: 'v-ji-m', name: 'Poignet Standard (16,5–18 cm)', type: 'size', value: 'M' },
    ],
    inStock: true,
    stockCount: 20,
    tags: ['Jonc Rigide', 'Cauri'],
  },

  // 16. BRACELET CHAÎNE MÉDAILLON ÉMAIL
  {
    id: 'lum-bij-16',
    slug: 'bracelet-chaine-medaillon-email',
    name: 'Bracelet Chaîne Médaillon Émail',
    subtitle: 'Maillons Forçat Dorés & Pendentif Afrique Corail',
    category: 'bracelets',
    categoryLabel: 'Manchettes & Bracelets',
    priceMAD: 780,
    rating: 4.86,
    reviewsCount: 51,
    image: JEWELRY_IMAGES.earringArcs,
    galleryImages: [JEWELRY_IMAGES.earringArcs],
    description:
      "Un bracelet gourmette raffiné animé par notre pendentif émaillé corail et feuilles d'or. Se porte seul en touche colorée ou accumulé avec une manchette dorée.",
    details: {
      origin: 'Fès & Casablanca',
      composition: 'Chaîne plaquée or 24K, médaille émaillée à la main.',
      dimensions: 'Longueur réglable 16 à 19 cm',
    },
    variants: [
      { id: 'v-bcme-cor', name: 'Émail Corail Feu', type: 'color', value: 'Corail' },
      { id: 'v-bcme-tur', name: 'Émail Bleu Lagon', type: 'color', value: 'Bleu Lagon' },
    ],
    inStock: true,
    stockCount: 30,
    tags: ['Accumulation', 'Émail'],
  },

  // 17. MANCHETTE ONDES ARCHITECTURALES
  {
    id: 'lum-bij-17',
    slug: 'manchette-ondes-architecturales',
    name: 'Manchette Ondes Architecturales',
    subtitle: 'Triple Fil d’Or Croisé en Sculpture Libre',
    category: 'bracelets',
    categoryLabel: 'Manchettes & Bracelets',
    priceMAD: 1380,
    rating: 4.94,
    reviewsCount: 46,
    image: JEWELRY_IMAGES.earringCurve,
    galleryImages: [JEWELRY_IMAGES.earringCurve, JEWELRY_IMAGES.cuffOcean],
    description:
      "Trois rubans de laiton doré forgés à chaud s'entrelacent autour du poignet pour former une manchette ajourée qui laisse respirer la peau.",
    details: {
      origin: 'Casablanca',
      composition: 'Laiton forgé doré à l’or fin 24 carats.',
      dimensions: 'Largeur 6,5 cm · Ajustable',
    },
    variants: [
      { id: 'v-moa-std', name: 'Or Satiné Standard', type: 'finish', value: 'Or Satiné' },
    ],
    inStock: true,
    stockCount: 14,
    tags: ['Sculptural', 'Soirée'],
  },

  // 18. COLLIER RAS-DU-COU CHAÎNE & CAURIS
  {
    id: 'lum-bij-18',
    slug: 'collier-ras-du-cou-cauris',
    name: 'Collier Ras-du-Cou Couronne de Cauris',
    subtitle: 'Cinq Cauris Dorés Suspendus sur Maille Serpent',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 1450,
    rating: 4.92,
    reviewsCount: 62,
    image: JEWELRY_IMAGES.torqueSovereign,
    galleryImages: [JEWELRY_IMAGES.torqueSovereign, JEWELRY_IMAGES.cuffOcean],
    description:
      "Cinq coquillages cauris moulés en laiton doré rythment une souple chaîne serpent plate épousant le creux des clavicules.",
    details: {
      origin: 'Essaouira & Dakar',
      composition: 'Plaqué or 24K sur acier bijoutier.',
      dimensions: 'Longueur 38 cm + chaînette d’extension 5 cm',
    },
    variants: [
      { id: 'v-rcc-or', name: 'Tout Or 24K', type: 'finish', value: 'Tout Or' },
      { id: 'v-rcc-mix', name: 'Or & Cauris Naturels', type: 'finish', value: 'Mixte Naturel' },
    ],
    inStock: true,
    stockCount: 23,
    tags: ['Ras-du-cou', 'Été'],
  },

  // 19. SAUTOIR MÉDAILLON ŒIL DE TIGRE
  {
    id: 'lum-bij-19',
    slug: 'sautoir-medaillon-oeil-de-tigre',
    name: 'Sautoir Médaillon Horizons',
    subtitle: 'Longue Chaîne 65 cm & Grande Pierre Œil de Tigre',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 1290,
    rating: 4.91,
    reviewsCount: 55,
    image: JEWELRY_IMAGES.earringTigereye,
    galleryImages: [JEWELRY_IMAGES.earringTigereye, JEWELRY_IMAGES.earringPyramid],
    description:
      "Un sautoir lumineux mettant à l'honneur la silhouette texturée d'Afrique prolongée d'un grand anneau où flotte une sphère d'Œil de Tigre.",
    details: {
      origin: 'Marrakech',
      composition: 'Laiton doré 24K, pierre naturelle 12 mm.',
      dimensions: 'Chaîne 65 cm · Pendentif 8,5 cm',
    },
    variants: [
      { id: 'v-saut-65', name: 'Chaîne 65 cm', type: 'size', value: '65 cm' },
      { id: 'v-saut-75', name: 'Chaîne Longue 75 cm', type: 'size', value: '75 cm' },
    ],
    inStock: true,
    stockCount: 19,
    tags: ['Sautoir', 'Œil de Tigre'],
  },

  // 20. COLLIER PYRAMIDE FINE
  {
    id: 'lum-bij-20',
    slug: 'collier-pendentif-pyramide-fine',
    name: 'Collier Pendentif Pyramide Fine',
    subtitle: 'Chaîne Maillon Fin & Triangle Afrique Ajouré',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 980,
    rating: 4.89,
    reviewsCount: 48,
    image: JEWELRY_IMAGES.earringPyramid,
    galleryImages: [JEWELRY_IMAGES.earringPyramid],
    description:
      "Le charme graphique des Créoles Pyramide décliné en pendentif délicat pour habiller un décolleté en V avec justesse et éclat.",
    details: {
      origin: 'Rabat',
      composition: 'Vermeil or 18 carats.',
      dimensions: 'Chaîne 45 cm réglable · Pendentif 3,8 cm',
    },
    variants: [
      { id: 'v-cpy-45', name: 'Chaîne 45 cm', type: 'size', value: '45 cm' },
    ],
    inStock: true,
    stockCount: 29,
    tags: ['Minimaliste', 'Cadeau Idéal'],
  },

  // 21. COLLIER ONDE ARCHITECTURAL
  {
    id: 'lum-bij-21',
    slug: 'collier-onde-architectural',
    name: 'Collier Onde Architectural',
    subtitle: 'Tour de Cou Souple à Courbe Sculptée',
    category: 'colliers',
    categoryLabel: 'Colliers & Torques',
    priceMAD: 1620,
    rating: 4.94,
    reviewsCount: 42,
    image: JEWELRY_IMAGES.earringCurve,
    galleryImages: [JEWELRY_IMAGES.earringCurve, JEWELRY_IMAGES.torqueInfinity],
    description:
      "Façonné d'un seul fil continu de bronze doré, ce tour de cou fluide vient dessiner une arabesque asymétrique sur la clavicule.",
    details: {
      origin: 'Casablanca & Paris',
      composition: 'Bronze d’art plaqué or 24 carats.',
      dimensions: 'Ouverture arrière discrète · Diamètre 13,5 cm',
    },
    variants: [
      { id: 'v-coa-or', name: 'Or Brossé Couture', type: 'finish', value: 'Or Brossé' },
    ],
    inStock: true,
    stockCount: 12,
    tags: ['Couture', 'Édition Limitée'],
  },

  // 22. BOUCLES COURONNE ÉTOILÉE SOLAIRE
  {
    id: 'lum-bij-22',
    slug: 'boucles-clous-soleil-mini',
    name: 'Boucles Clous Éclats Solaires',
    subtitle: 'Paire de Mini Rayons d’Or 18K pour le Lobe',
    category: 'boucles',
    categoryLabel: "Boucles & Bijoux d'Oreille",
    priceMAD: 650,
    rating: 4.90,
    reviewsCount: 71,
    image: JEWELRY_IMAGES.earcuffSun,
    galleryImages: [JEWELRY_IMAGES.earcuffSun],
    description:
      "Conçues pour être associées au bijou d'oreille Rayons Solaires ou portées en solitaire discret, ces boucles clous diffusent cinq rayons lumineux autour du lobe.",
    details: {
      origin: 'Marrakech',
      composition: 'Vermeil or 18K, poussoirs sécurisés.',
      dimensions: 'Envergure 2,2 cm',
    },
    variants: [
      { id: 'v-bcsm-or', name: 'Paire Or Vermeil', type: 'finish', value: 'Or Vermeil' },
    ],
    inStock: true,
    stockCount: 36,
    tags: ['Discret', 'Duo Ear-Cuff'],
  },

  // 23. PARURE LUMIÈRE D'ÉMAIL & CORAIL
  {
    id: 'lum-bij-23',
    slug: 'parure-lumiere-email-corail',
    name: "Parure Lumière d'Émail & Corail",
    subtitle: 'Boucles Arcs Émaillés + Bracelet Chaîne Assorti',
    category: 'parures',
    categoryLabel: "Parures d'Apparat",
    priceMAD: 1490,
    originalPriceMAD: 1670,
    rating: 4.95,
    reviewsCount: 38,
    image: JEWELRY_IMAGES.earringArcs,
    galleryImages: [JEWELRY_IMAGES.earringArcs, JEWELRY_IMAGES.torqueInfinity],
    description:
      "Un coffret vibrant célébrant l'art de l'émail grand feu associé à l'éclat solaire du laiton doré 24 carats.",
    details: {
      origin: 'Fès & Casablanca',
      composition: 'Laiton doré 24K & émail artisanal.',
      dimensions: 'Coffret complet 2 pièces avec certificat',
    },
    variants: [
      { id: 'v-ple-corail', name: 'Émail Corail & Feuille d’Or', type: 'color', value: 'Corail & Or' },
    ],
    inStock: true,
    stockCount: 16,
    tags: ['Parure', 'Artisanat'],
  },

  // 24. COFFRET TRIO HÉRITAGE VELOURS (PARURE COMPLÈTE)
  {
    id: 'lum-bij-24',
    slug: 'coffret-trio-heritage-velours',
    name: 'Coffret Trio Héritage Velours',
    subtitle: 'Torque Nœud Infini + Manchette Spirale + Rayons Solaires',
    category: 'parures',
    categoryLabel: "Parures d'Apparat",
    priceMAD: 2350,
    originalPriceMAD: 2890,
    rating: 4.99,
    reviewsCount: 109,
    image: JEWELRY_IMAGES.torqueInfinity,
    galleryImages: [
      JEWELRY_IMAGES.torqueInfinity,
      JEWELRY_IMAGES.cuffOcean,
      JEWELRY_IMAGES.earcuffSun,
      JEWELRY_IMAGES.torqueSovereign,
    ],
    description:
      "Notre écrin le plus convoité pour les grands événements et présents d'exception. Réunit nos trois icônes d'orfèvrerie dans un coffret capitonné velours avec pochons individuels et chamoisine.",
    details: {
      origin: 'Atelier Lumière · Casablanca',
      composition: 'Or fin 24 carats sur laiton massif, cauri naturel sélectionné.',
      dimensions: 'Coffret grand format 30 x 24 x 8 cm',
    },
    variants: [
      { id: 'v-trio-velours', name: 'Écrin Velours Rubis & Or 24K', type: 'finish', value: 'Velours Rubis' },
      { id: 'v-trio-noir', name: 'Écrin Velours Ébène & Or 24K', type: 'finish', value: 'Velours Ébène' },
    ],
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    isNew: true,
    has3DModel: true,
    modelType: 'torque',
    tags: ['Coffret Cadeau', 'Best-seller', 'Mariage'],
  },
];

export const DISCOUNT_CODES = [
  { code: 'LUMIERE10', percentage: 10, minSpendMAD: 1000, description: '10% de réduction sur votre commande (Dès 1 000 MAD)' },
  { code: 'BIENVENUE', fixedMAD: 250, minSpendMAD: 1500, description: '250 MAD offerts pour votre première acquisition (Dès 1 500 MAD)' },
  { code: 'VIP2026', percentage: 15, minSpendMAD: 3000, description: 'Privilège VIP : 15% de réduction exclusive (Dès 3 000 MAD)' },
];
