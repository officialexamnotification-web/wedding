import React from 'react';

export type MonogramLayout =
  | 'interlocked'
  | 'inline-serif'
  | 'stacked'
  | 'diagonal-split'
  | 'orbital-crown';

export type MonogramTone = 'gold' | 'crimson' | 'ivory' | 'theme';

export interface MonogramStyleMeta {
  themeId: string;
  styleName: string;
  motifSummary: string;
  layout: MonogramLayout;
  fontClass: string;
  canvasFont: string;
  lightStroke: string;
  lightAccent: string;
  darkStroke: string;
  darkAccent: string;
  geometryKind:
    | 'jharokha'
    | 'lotus'
    | 'octagon'
    | 'wreath'
    | 'halo'
    | 'diamond-deco'
    | 'split-oval'
    | 'diya-arch'
    | 'hex-jaali'
    | 'gopuram'
    | 'rose-cameo'
    | 'candle-star'
    | 'gift-tag'
    | 'palna'
    | 'crescent'
    | 'flute-feather'
    | 'kalash'
    | 'rangoli'
    | 'payal-arch'
    | 'thali'
    | 'chhatri'
    | 'matki'
    | 'surya'
    | 'modak-arch'
    | 'signet'
    | 'shikhar'
    | 'bandhani-diamond'
    | 'kolam'
    | 'rub-el-hizb'
    | 'kalgi-oval'
    | 'olive-arch'
    | 'ocean-pearl'
    | 'patrika-katha-crest'
    | 'meenakari-medallion'
    | 'bioscope-reels'
    | 'kavad-shutters'
    | 'shahi-express-crest'
    | 'utsav-pustika-crest'
    | 'ram-bow-lotus';
}

export const TEMPLATE_MONOGRAM_REGISTRY: Record<string, MonogramStyleMeta> = {
  'shubho-drishti': {
    themeId: 'shubho-drishti',
    styleName: 'Shankha-Pola Lotus Seal',
    motifSummary: 'A Bengali lotus medallion framed in sindoor red, heirloom gold and ivory',
    layout: 'stacked',
    fontClass: 'font-bodoni',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#9C1B24',
    lightAccent: '#B8893A',
    darkStroke: '#F0D69A',
    darkAccent: '#FFF4DF',
    geometryKind: 'lotus',
  },
  'dilli-bioscope': {
    themeId:'dilli-bioscope',styleName:'Chandni Chowk Twin Reels',motifSummary:'Twin brass film reels above a vintage cinema camera with a hand crank',
    layout:'inline-serif',fontClass:'font-display',canvasFont:'Georgia, serif',lightStroke:'#782019',lightAccent:'#cd963c',darkStroke:'#fff4d9',darkAccent:'#edbd6b',geometryKind:'bioscope-reels',
  },
  'kavad-e-ishq': {
    themeId: 'kavad-e-ishq', styleName: 'Mewar Kavad Jharokha',
    motifSummary: 'Twin carved doors under a scalloped Mewar arch, with gold hinges and a floral latch',
    layout: 'inline-serif', fontClass: 'font-display', canvasFont: 'Georgia, serif',
    lightStroke: '#761d17', lightAccent: '#c68f34', darkStroke: '#fff6da', darkAccent: '#fad27e',
    geometryKind: 'kavad-shutters',
  },
  'shahi-shaadi-express': {
    themeId: 'shahi-shaadi-express',
    styleName: 'Maharaja Express Brass Wheel Crest',
    motifSummary: 'Heritage spoked brass locomotive medallion crowned with royal wings and serif initials',
    layout: 'inline-serif',
    fontClass: 'font-display',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#0D2D22',
    lightAccent: '#C89D48',
    darkStroke: '#FAF2E0',
    darkAccent: '#F4DB96',
    geometryKind: 'shahi-express-crest',
  },
  'utsav-pustika': {
    themeId: 'utsav-pustika',
    styleName: 'Swarna Parinay · Swarna Milan',
    motifSummary: 'Two interlocking wedding bands crowned with a faceted diamond, each holding one initial',
    layout: 'inline-serif',
    fontClass: 'font-display',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#57162A',
    lightAccent: '#AD7728',
    darkStroke: '#F6EEDB',
    darkAccent: '#DFBE7B',
    geometryKind: 'utsav-pustika-crest',
  },
  'devbhoomi-sangam': {
    themeId: 'devbhoomi-sangam', styleName: 'Kailash Temple Crest',
    motifSummary: 'A temple arch in alpine blue and brass framing the couple’s initials',
    layout: 'inline-serif', fontClass: 'font-playfair', canvasFont: 'Georgia, serif',
    lightStroke: '#263D50', lightAccent: '#AB7933', darkStroke: '#F6D793', darkAccent: '#FFF3D0',
    geometryKind: 'gopuram',
  },
  'kaagaz-paper-walk': {
    themeId: 'kaagaz-paper-walk',
    styleName: 'Surya Bagh Scalloped Chhatri Crest',
    motifSummary: 'A scalloped Jaipur medallion crowned with a miniature chhatri and lotus finial',
    layout: 'inline-serif',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#8E1B28',
    lightAccent: '#C59032',
    darkStroke: '#F5D68E',
    darkAccent: '#FFF4DC',
    geometryKind: 'patrika-katha-crest',
  },
  jharokha: {
    themeId: 'jharokha',
    styleName: 'Mewar Jharokha Portal',
    motifSummary: 'Twin-turret cusped palace arch with kalash finial & serif lockup',
    layout: 'inline-serif',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#B3261E',
    lightAccent: '#C2933F',
    darkStroke: '#F2CA74',
    darkAccent: '#FAF6EE',
    geometryKind: 'jharokha',
  },
  paithani: {
    themeId: 'paithani',
    styleName: 'Paithani Zari Octagon',
    motifSummary: 'Mirrored peacock plumes inside an authentic Maharashtrian zari frame',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#5A1668',
    lightAccent: '#C9932A',
    darkStroke: '#E6B86A',
    darkAccent: '#F3D2EA',
    geometryKind: 'octagon',
  },
  'mehndi-jhoola': {
    themeId: 'mehndi-jhoola',
    styleName: 'Marigold & Mango Wreath',
    motifSummary: 'Hand-braided genda blossoms & tulsi leaves framing stacked initials',
    layout: 'stacked',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#3F7D3A',
    lightAccent: '#E08B15',
    darkStroke: '#F4B41A',
    darkAccent: '#A7E8A2',
    geometryKind: 'wreath',
  },
  'sheesh-mahal': {
    themeId: 'sheesh-mahal',
    styleName: 'Sheesh Cut-Mirror Star',
    motifSummary: 'Art-Deco 8-point faceted mirror diamond & geometric hairline glint',
    layout: 'diagonal-split',
    fontClass: 'font-italiana',
    canvasFont: '"Italiana", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#7C5A22',
    lightAccent: '#B5893E',
    darkStroke: '#E8C57B',
    darkAccent: '#FAF6EE',
    geometryKind: 'diamond-deco',
  },
  ivory: {
    themeId: 'ivory',
    styleName: 'Alabaster Jasmine Split-Oval',
    motifSummary: 'Minimalist Swiss letterpress oval pierced by a single jasmine sprig',
    layout: 'diagonal-split',
    fontClass: 'font-italiana',
    canvasFont: '"Italiana", "Cormorant Garamond", serif',
    lightStroke: '#262838',
    lightAccent: '#A8916B',
    darkStroke: '#EFECE6',
    darkAccent: '#C9B38B',
    geometryKind: 'split-oval',
  },
  deepotsav: {
    themeId: 'deepotsav',
    styleName: 'Ghat Deepmala Crest',
    motifSummary: 'Twin crescent river arch crowned with an earthen brass diya flame',
    layout: 'orbital-crown',
    fontClass: 'font-corinthia',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#B85D14',
    lightAccent: '#1E2D59',
    darkStroke: '#F5B841',
    darkAccent: '#FFE9B8',
    geometryKind: 'diya-arch',
  },
  roshni: {
    themeId: 'roshni',
    styleName: 'Ivory Jaali Hex-Shield',
    motifSummary: 'Geometric Mughal lattice hexagon with hanging brass lantern drop',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#8C1622',
    lightAccent: '#C99A42',
    darkStroke: '#E6B86A',
    darkAccent: '#FAF3E8',
    geometryKind: 'hex-jaali',
  },
  temple: {
    themeId: 'temple',
    styleName: 'Dravidian Gopuram Seal',
    motifSummary: 'Tiered South-Indian kalasam sanctum flanked by hanging temple bells',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#A62417',
    lightAccent: '#C88A2B',
    darkStroke: '#F2C166',
    darkAccent: '#FAF0DE',
    geometryKind: 'gopuram',
  },
  gulab: {
    themeId: 'gulab',
    styleName: 'Damask Rose Ribbon Cameo',
    motifSummary: 'Blush vertical oval framed by rosebuds & a knotted silk satin bow',
    layout: 'stacked',
    fontClass: 'font-pinyon',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#9D2743',
    lightAccent: '#C98A95',
    darkStroke: '#F4BAC7',
    darkAccent: '#E6B86A',
    geometryKind: 'rose-cameo',
  },
  'jashn-birthday': {
    themeId: 'jashn-birthday',
    styleName: 'Candlelight Starburst Halo',
    motifSummary: 'Sunburst celebration ring crowned by a slender glowing taper flame',
    layout: 'orbital-crown',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#6D28D9',
    lightAccent: '#D99A2B',
    darkStroke: '#E6B86A',
    darkAccent: '#FDF3D7',
    geometryKind: 'candle-star',
  },
  'confetti-garden': {
    themeId: 'confetti-garden',
    styleName: 'Keepsake Tag & Confetti Seal',
    motifSummary: 'Chamfered boutique gift-tag emblem with brass eyelet & festive stars',
    layout: 'diagonal-split',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#D94F3D',
    lightAccent: '#C88A2B',
    darkStroke: '#F59E7B',
    darkAccent: '#FDE68A',
    geometryKind: 'gift-tag',
  },
  'nanhe-kadam': {
    themeId: 'nanhe-kadam',
    styleName: 'Sankheda Palna & Ghungroo Crest',
    motifSummary: 'Painted nursery arch adorned with mauli cord & twin brass ghungroos',
    layout: 'stacked',
    fontClass: 'font-display',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#C4452B',
    lightAccent: '#D98A1A',
    darkStroke: '#F5B864',
    darkAccent: '#FBE6D4',
    geometryKind: 'palna',
  },
  'chanda-mama': {
    themeId: 'chanda-mama',
    styleName: 'Chandrani Crescent & Stars',
    motifSummary: 'Celestial midnight arch cradling crescent moon & twinkling constellations',
    layout: 'orbital-crown',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#1E3A5F',
    lightAccent: '#C9962B',
    darkStroke: '#F2CB78',
    darkAccent: '#E2E8F0',
    geometryKind: 'crescent',
  },
  'baal-gopal': {
    themeId: 'baal-gopal',
    styleName: 'Murlidhar Bansuri & Morpankh',
    motifSummary: 'Iridescent peacock-feather eye crossed by a golden sculpted bansuri',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#134E4A',
    lightAccent: '#D98A1A',
    darkStroke: '#F2C166',
    darkAccent: '#5EEAD4',
    geometryKind: 'flute-feather',
  },
  'shubh-aarti': {
    themeId: 'shubh-aarti',
    styleName: 'Purna Kalash Sanctum Seal',
    motifSummary: 'Sacred brass Purna Kalash crowned with mango leaves & coconut',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#8C1622',
    lightAccent: '#C9962B',
    darkStroke: '#E6B86A',
    darkAccent: '#FCA5A5',
    geometryKind: 'kalash',
  },
  'rangoli-utsav': {
    themeId: 'rangoli-utsav',
    styleName: 'Alpana Floral Mandala Wheel',
    motifSummary: '12-petal dotted festive rangoli rosette circling the center',
    layout: 'orbital-crown',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#C83E2B',
    lightAccent: '#D98A1A',
    darkStroke: '#F59E6C',
    darkAccent: '#FCD34D',
    geometryKind: 'rangoli',
  },
  'ladli-kanya': {
    themeId: 'ladli-kanya',
    styleName: 'Nandini Payal & Gota Crest',
    motifSummary: 'Rose gota-patti filigree arch with delicate silver payal drops',
    layout: 'stacked',
    fontClass: 'font-pinyon',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#B82952',
    lightAccent: '#C99A3B',
    darkStroke: '#F9A8D4',
    darkAccent: '#FDE68A',
    geometryKind: 'payal-arch',
  },
  'devi-kumkum': {
    themeId: 'devi-kumkum',
    styleName: 'Mogra & Kumkum Thali Ring',
    motifSummary: 'Concentric Banarasi brass thali rim beaded with jasmine buds & tilak',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#7A1632',
    lightAccent: '#D49A2A',
    darkStroke: '#F4B844',
    darkAccent: '#FBCFE8',
    geometryKind: 'thali',
  },
  'gulab-baisa': {
    themeId: 'gulab-baisa',
    styleName: 'Gulabi Garh Chhatri Seal',
    motifSummary: 'Jaipur pink-sandstone pavilion dome with dangling pearl latkans',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#C7385B',
    lightAccent: '#B88635',
    darkStroke: '#F5B8C8',
    darkAccent: '#E6B86A',
    geometryKind: 'chhatri',
  },
  'kanha-makhan': {
    themeId: 'kanha-makhan',
    styleName: 'Gokul Makhan Handi Crest',
    motifSummary: 'Festooned earthen butter handi beneath a Vrindavan peacock arc',
    layout: 'orbital-crown',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#1D4ED8',
    lightAccent: '#D98A1A',
    darkStroke: '#F2B43A',
    darkAccent: '#93C5FD',
    geometryKind: 'matki',
  },
  'veer-balak': {
    themeId: 'veer-balak',
    styleName: 'Suryavanshi Solar Shield',
    motifSummary: '16-ray Rajputana brass Surya sunburst framing princely serif lockup',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#C94A14',
    lightAccent: '#C48A1E',
    darkStroke: '#F59E0B',
    darkAccent: '#FDE68A',
    geometryKind: 'surya',
  },
  'ganesh-aashish': {
    themeId: 'ganesh-aashish',
    styleName: 'Vighnaharta Modak Toran',
    motifSummary: 'Stone-temple scalloped arch topped by golden modak & twin bells',
    layout: 'stacked',
    fontClass: 'font-display',
    canvasFont: '"Cormorant Garamond", Georgia, serif',
    lightStroke: '#A8321A',
    lightAccent: '#BD8319',
    darkStroke: '#F59E6C',
    darkAccent: '#FDE68A',
    geometryKind: 'modak-arch',
  },
  kohinoor: {
    themeId: 'kohinoor',
    styleName: 'Sindoori Royal Signet Crest',
    motifSummary: 'Faceted octagonal jewel rim crowned by an antique imperial crest',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#7A1120',
    lightAccent: '#B88735',
    darkStroke: '#E5B966',
    darkAccent: '#FAF0DE',
    geometryKind: 'signet',
  },
  vrindavan: {
    themeId: 'vrindavan',
    styleName: 'Braj Shikhar & Mogra Arch',
    motifSummary: 'Cobalt double-cusped mandir silhouette with cascading jasmine buds',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#17346E',
    lightAccent: '#C49A3C',
    darkStroke: '#E6BC63',
    darkAccent: '#DBEAFE',
    geometryKind: 'shikhar',
  },
  'vrindavan-mandir-walk-in': {
    themeId: 'vrindavan-mandir-walk-in',
    styleName: 'Vrindavan Deep-Shikhar Crest',
    motifSummary: 'Temple shikhar outline with Braj blue enamel, paired diya points and a sacred gold halo',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#17346E',
    lightAccent: '#C49A3C',
    darkStroke: '#E6BC63',
    darkAccent: '#DBEAFE',
    geometryKind: 'shikhar',
  },
  'tides-of-love-goa': {
    themeId: 'tides-of-love-goa',
    styleName: 'Sagarika Pearl Seal',
    motifSummary: 'Ivory pearl held by rolling sea lines inside a deep-ocean ring with sea-glass accents',
    layout: 'orbital-crown',
    fontClass: 'font-italiana',
    canvasFont: '"Italiana", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#286B68',
    lightAccent: '#D4A56A',
    darkStroke: '#A7DED4',
    darkAccent: '#F4D8AE',
    geometryKind: 'ocean-pearl',
  },
  kesariya: {
    themeId: 'kesariya',
    styleName: 'Bandhani Leheriya Diamond',
    motifSummary: 'Tilted Rajasthani tie-dye bindu diamond with gotta-patti corners',
    layout: 'diagonal-split',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#C83E1B',
    lightAccent: '#E08B15',
    darkStroke: '#F59E42',
    darkAccent: '#FDE68A',
    geometryKind: 'bandhani-diamond',
  },
  'pattu-zari': {
    themeId: 'pattu-zari',
    styleName: 'Kanchi Kolam & Zari Frame',
    motifSummary: 'Interlaced rice-flour Kolam knot framed by temple-zari trim',
    layout: 'interlocked',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#1C4D3B',
    lightAccent: '#C9962B',
    darkStroke: '#E6B86A',
    darkAccent: '#A7F3D0',
    geometryKind: 'kolam',
  },
  mehr: {
    themeId: 'mehr',
    styleName: 'Charbagh Rub-el-Hizb Star',
    motifSummary: '8-point Mughal geometric star with hanging sky-lantern pearls',
    layout: 'orbital-crown',
    fontClass: 'font-italiana',
    canvasFont: '"Italiana", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#8F6A24',
    lightAccent: '#B68A3A',
    darkStroke: '#E6C27A',
    darkAccent: '#FAF6EE',
    geometryKind: 'rub-el-hizb',
  },
  kalgi: {
    themeId: 'kalgi',
    styleName: 'Sovereign Sarpech Kalgi Oval',
    motifSummary: 'Jewelled emerald-pearl kalgi plume crowning an Anand Karaj oval',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#D65A14',
    lightAccent: '#1B5E44',
    darkStroke: '#F5A642',
    darkAccent: '#6EE7B7',
    geometryKind: 'kalgi-oval',
  },
  'neelam-meenakari': {
    themeId: 'neelam-meenakari',
    styleName: 'Neelam Peacock-Eye Enamel Medallion',
    motifSummary: 'A fine gold medallion with a sapphire rosette and mirrored peacock scrolls',
    layout: 'interlocked',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#0B285E',
    lightAccent: '#C89B3C',
    darkStroke: '#E4BC59',
    darkAccent: '#FFF4D8',
    geometryKind: 'meenakari-medallion',
  },
  'shahi-badami': {
    themeId: 'shahi-badami',
    styleName: 'Kashmiri Badami Crown Seal',
    motifSummary: 'Royal burgundy signet crest crowned with sovereign golden tiara & paisley',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#8B1A2B',
    lightAccent: '#C59B38',
    darkStroke: '#F3CF7A',
    darkAccent: '#FAF0DE',
    geometryKind: 'signet',
  },
  'van-upvan': {
    themeId: 'van-upvan',
    styleName: 'Sage Botanical Meadow Wreath',
    motifSummary: 'Sunlit sage-green botanical wreath with wildflower blossoms & golden seal',
    layout: 'orbital-crown',
    fontClass: 'font-playfair',
    canvasFont: '"Playfair Display", Georgia, serif',
    lightStroke: '#3B5944',
    lightAccent: '#C59B38',
    darkStroke: '#E6C27A',
    darkAccent: '#E9EFE8',
    geometryKind: 'wreath',
  },
  'sindoori-rajhans': {
    themeId: 'sindoori-rajhans',
    styleName: 'Rajhans Swarn Kalash Seal',
    motifSummary: 'Opulent maroon temple sanctum crest with golden Rajhans & lotus motifs',
    layout: 'inline-serif',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", Georgia, serif',
    lightStroke: '#7B1113',
    lightAccent: '#D4A23F',
    darkStroke: '#F5D07E',
    darkAccent: '#FAF0DE',
    geometryKind: 'kalash',
  },
  'rajsi-baingani': {
    themeId: 'rajsi-baingani',
    styleName: 'Marwar Filigree Octagon Crest',
    motifSummary: 'Imperial mulberry-purple and 24k gold arabesque octagonal signet',
    layout: 'interlocked',
    fontClass: 'font-bodoni',
    canvasFont: '"Bodoni Moda", Georgia, serif',
    lightStroke: '#5E1B4C',
    lightAccent: '#D4A84B',
    darkStroke: '#F3CF7A',
    darkAccent: '#F7D9EE',
    geometryKind: 'octagon',
  },
  'neel-chandani': {
    themeId: 'neel-chandani',
    styleName: 'Neel Chandani Platinum Star',
    motifSummary: 'Midnight navy celestial crest with platinum-silver filigree & starlight',
    layout: 'diagonal-split',
    fontClass: 'font-italiana',
    canvasFont: '"Italiana", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#1E3A6D',
    lightAccent: '#94A3B8',
    darkStroke: '#E2E8F0',
    darkAccent: '#93C5FD',
    geometryKind: 'diamond-deco',
  },
  'ram-janaki-swayamvar': {
    themeId: 'ram-janaki-swayamvar',
    styleName: 'Janaki Dhanush & Lotus Seal',
    motifSummary: 'A Mithila vermilion lotus crest framed by a ceremonial bow with refined gold lettering',
    layout: 'stacked',
    fontClass: 'font-cinzel',
    canvasFont: '"Cinzel", "Cormorant Garamond", Georgia, serif',
    lightStroke: '#A83224',
    lightAccent: '#D49A32',
    darkStroke: '#F2C66D',
    darkAccent: '#FFF4DF',
    geometryKind: 'ram-bow-lotus',
  },
};

export function getMonogramMeta(themeId?: string): MonogramStyleMeta {
  if (themeId && TEMPLATE_MONOGRAM_REGISTRY[themeId]) {
    return TEMPLATE_MONOGRAM_REGISTRY[themeId];
  }
  return TEMPLATE_MONOGRAM_REGISTRY.jharokha;
}

interface TemplateMonogramProps {
  themeId?: string;
  groomInitial: string;
  brideInitial: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: MonogramTone;
  className?: string;
}

export const TemplateMonogram: React.FC<TemplateMonogramProps> = ({
  themeId = 'jharokha',
  groomInitial,
  brideInitial,
  size = 'md',
  tone = 'gold',
  className = '',
}) => {
  const meta = getMonogramMeta(themeId);

  const gChar = (groomInitial || 'A').trim().slice(0, 2).toUpperCase();
  const bChar = (brideInitial || 'M').trim().slice(0, 2);
  const isSymbolicSecond = bChar === '★' || bChar === 'ॐ';

  const dimensions =
    size === 'sm'
      ? 'w-14 h-16'
      : size === 'lg'
        ? 'w-24 h-28'
        : size === 'xl'
          ? 'w-32 h-36'
          : 'w-[72px] h-[84px]';

  if (themeId === 'dilli-bioscope') return (
    <svg className={dimensions+' '+className} viewBox="0 0 160 148" aria-label="Dilli Bioscope" role="img" color={tone==='ivory'||tone==='gold'?meta.darkStroke:meta.lightStroke}>
      <use href="/cards/dilli-bioscope/crest.svg#bioscope"/><g fill="currentColor" fontFamily="Georgia,serif" textAnchor="middle" fontSize="40"><text x="47" y="97">{Array.from(gChar)[0]}</text><text x="80" y="91" fontSize="22" fill="#d8a34b">&amp;</text><text x="113" y="97">{Array.from(bChar.toUpperCase())[0]}</text></g>
    </svg>
  );
  if (themeId === 'kavad-e-ishq') return (
    <svg className={dimensions + ' ' + className} viewBox="0 0 160 148" aria-label="Kavad-e-Ishq" role="img">
      <g color={tone === 'ivory' || tone === 'gold' ? meta.darkStroke : meta.lightStroke}>
        <use href="/cards/kavad-e-ishq/crest.svg?v=2#kavad" />
        <g fill="currentColor" fontFamily="Georgia,serif" fontWeight="400" textAnchor="middle" fontSize="42">
          <text x="51" y="93">{Array.from(gChar)[0]}</text>
          <text x="80" y="86" fill="#ca943e" fontSize="22" fontStyle="italic">&amp;</text>
          <text x="109" y="93">{Array.from(bChar.toUpperCase())[0]}</text>
        </g>
      </g>
    </svg>
  );
  if (themeId === 'shahi-shaadi-express') {
    return (
        <svg className={dimensions + ' ' + className} viewBox="0 0 140 112" fill="none" role="img" aria-label="Shahi Shaadi Express">
          <g stroke="#e0b258" strokeWidth="2">
            <path fill="#12372e" d="M35 45 2 34q4 22 31 32l-20-5q7 15 31 17h52q24-2 31-17l-20 5q27-10 31-32l-33 11Z"/>
            <path d="M9 44l23 9m99-9-23 9"/>
            <circle cx="70" cy="57" r="45" fill="#10352c"/>
            <circle cx="70" cy="57" r="39" strokeWidth="1"/>
            <path fill="#edc676" d="M70 25Q54 23 52 11L63 16 70 3 77 16 88 11Q86 23 70 25ZM70 92l7 7-7 8-7-8Z"/>
          </g>
          <g fill="#fff0c7" fontFamily="Georgia, serif" fontSize="32" textAnchor="middle">
            <text x="51" y="68">{gChar}</text>
            <text x="70" y="62" fontSize="14" fill="#efc775">&amp;</text>
            <text x="89" y="68">{bChar.toUpperCase()}</text>
          </g>
        </svg>
    );
  }

  if (themeId === 'utsav-pustika') {
    const dark = tone === 'ivory';
    return (
      <svg className={dimensions + ' ' + className} viewBox="0 0 140 130" fill="none" role="img" aria-label="Swarna Parinay · Swarna Milan">
        <path d="M70 54 A35 35 0 1 0 70 96 M73 91 A35 35 0 0 0 73 59 M70 54 A35 35 0 1 1 70 96 M67 59 A35 35 0 0 0 67 91 M20 54 A30 30 0 0 0 30 103 M120 54 A30 30 0 0 1 110 103 M70 42 L53 25 L60 17 H80 L87 25 Z M53 25 H87 M60 17 L65 25 L70 42 L75 25 L80 17 M65 25 L70 17 L75 25 M70 5 V11 M44 18 L49 21 M96 18 L91 21 M70 108 L73 113 L70 118 L67 113 Z" stroke={dark ? meta.darkAccent : meta.lightAccent} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <g fill={dark ? meta.darkStroke : meta.lightStroke} textAnchor="middle" fontFamily="Georgia,serif" fontSize="31">
          <text x="36" y="85">{gChar}</text>
          <text x="104" y="85">{bChar}</text>
        </g>
      </svg>
    );
  }

  if (themeId === 'devbhoomi-sangam') {
    return (
      <svg className={dimensions + " " + className} viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kailash Parinay Monogram">
            <path d="M70 8 L70 15" stroke="#9D6B2F" strokeWidth="1.35" strokeLinecap="round" />
            <path d="M64 21.5 C64 16.8 66.6 15 70 15 C73.4 15 76 16.8 76 21.5 L77.5 23.5 H62.5 Z" stroke="#9D6B2F" strokeWidth="1.25" fill="#9D6B2F" fillOpacity="0.14" strokeLinejoin="round" />
            <circle cx="70" cy="25.4" r="1.35" fill="#9D6B2F" />
            <path d="M27 112 V52 C27 35 45 30 70 27.5 C95 30 113 35 113 52 V112 Q70 125 27 112 Z" stroke="#1B273A" strokeWidth="1.5" />
            <path d="M33 107.5 V54 C33 40 48 36 70 33.8 C92 36 107 40 107 54 V107.5 Q70 118 33 107.5 Z" stroke="#9D6B2F" strokeWidth="0.95" strokeDasharray="2.4 2.4" />
            <path d="M42 103 L55 92 L63 98 L75 89 L84 96 L98 103" stroke="#9D6B2F" strokeWidth="1.05" strokeOpacity="0.58" strokeLinecap="round" strokeLinejoin="round" />
            <g stroke="#8E2B37" strokeWidth="1.15" strokeLinecap="round">
              <path d="M51 116.5 Q60.5 123.5 70 124.5 Q79.5 123.5 89 116.5" fill="none" />
              <circle cx="70" cy="124.5" r="2.4" fill="#8E2B37" fillOpacity="0.24" />
              <circle cx="61" cy="121.5" r="1.5" fill="#9D6B2F" stroke="none" />
              <circle cx="79" cy="121.5" r="1.5" fill="#9D6B2F" stroke="none" />
            </g>
            <text x="70" y="75" textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif">
              <tspan fill="#1B273A" fontSize="27" fontWeight="600">{gChar}</tspan><tspan fill="#9D6B2F" fontSize="18.5" fontStyle="italic" fontWeight="500" dx="3" dy="-1">&amp;</tspan><tspan fill="#1B273A" fontSize="27" fontWeight="600" dx="3" dy="1">{bChar}</tspan>
            </text>
          </svg>
    );
  }

  // Resolve balanced palette so every tone maintains strong luxury contrast
  let primaryStroke = meta.lightStroke;
  let secondaryAccent = meta.lightAccent;
  let letterColor = meta.lightStroke;
  let ampersandColor = meta.lightAccent;

  if (tone === 'ivory') {
    primaryStroke = '#FAF6EE';
    secondaryAccent = '#E6B86A';
    letterColor = '#FAF6EE';
    ampersandColor = '#E6B86A';
  } else if (tone === 'gold') {
    primaryStroke = meta.darkStroke;
    secondaryAccent = meta.darkAccent;
    letterColor = '#FAF6EE';
    ampersandColor = meta.darkStroke;
  } else if (tone === 'crimson') {
    primaryStroke = meta.lightStroke;
    secondaryAccent = meta.lightAccent;
    letterColor = meta.lightStroke;
    ampersandColor = meta.lightAccent;
  } else if (tone === 'theme') {
    primaryStroke = meta.lightStroke;
    secondaryAccent = meta.lightAccent;
    letterColor = meta.lightStroke;
    ampersandColor = meta.lightAccent;
  }

  if (meta.geometryKind === 'meenakari-medallion') {
    primaryStroke = '#B99142';
    secondaryAccent = '#1D7886';
    letterColor = '#102A58';
    ampersandColor = '#B99142';
  }

  const renderFrameSvg = () => {
    switch (meta.geometryKind) {
      case 'ram-bow-lotus':
        return (
          <>
            <path d="M38 26C15 43 15 105 38 122M102 26C125 43 125 105 102 122" stroke={primaryStroke} strokeWidth="2" fill="none" />
            <path d="M38 26Q70 74 38 122M102 26Q70 74 102 122" stroke={secondaryAccent} strokeWidth="1.2" fill="none" />
            <path d="M70 12C76 22 82 28 78 36C74 32 70 30 70 30C70 30 66 32 62 36C58 28 64 22 70 12Z" stroke={primaryStroke} strokeWidth="1.6" fill={secondaryAccent} fillOpacity="0.16" />
            <circle cx="70" cy="74" r="31" stroke={primaryStroke} strokeWidth="1.5" />
            <circle cx="70" cy="74" r="26" stroke={secondaryAccent} strokeWidth="0.9" strokeDasharray="2 3" />
            <path d="M42 110Q70 132 98 110M52 119Q70 130 88 119" stroke={primaryStroke} strokeWidth="1.4" fill="none" />
          </>
        );

      case 'ocean-pearl':
        return (
          <>
            <circle cx="70" cy="72" r="43" stroke={primaryStroke} strokeWidth="1.7" />
            <circle cx="70" cy="72" r="36" stroke={secondaryAccent} strokeWidth="1" strokeDasharray="1.5 3" />
            <path d="M31 78C42 67 52 89 63 78S84 67 95 78S106 89 117 78" stroke={primaryStroke} strokeWidth="1.7" fill="none" strokeLinecap="round" />
            <path d="M36 88C47 77 57 99 68 88S89 77 100 88S110 97 114 93" stroke={secondaryAccent} strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <path d="M70 12C78 23 87 30 82 40C78 37 74 35 70 35C66 35 62 37 58 40C53 30 62 23 70 12Z" stroke={secondaryAccent} strokeWidth="1.5" fill={secondaryAccent} fillOpacity="0.14" />
            <circle cx="70" cy="64" r="8" stroke={secondaryAccent} strokeWidth="1.5" fill={secondaryAccent} fillOpacity="0.24" />
            <path d="M51 119H89M60 126H80" stroke={secondaryAccent} strokeWidth="1.2" strokeLinecap="round" />
          </>
        );

      case 'lotus':
        return (
          <>
            {/* Blooming lotus petals above & cradling base */}
            <path
              d="M70 10C76 20 82 27 79 34C74 30 70 28 70 28C70 28 66 30 61 34C58 27 64 20 70 10Z"
              stroke={primaryStroke}
              strokeWidth="1.6"
              fill={secondaryAccent}
              fillOpacity="0.14"
            />
            <path
              d="M52 24C60 22 65 28 63 35C56 34 51 31 52 24ZM88 24C80 22 75 28 77 35C84 34 89 31 88 24Z"
              stroke={secondaryAccent}
              strokeWidth="1.4"
            />
            <circle cx="70" cy="74" r="42" stroke={primaryStroke} strokeWidth="1.5" strokeOpacity="0.88" />
            <circle cx="70" cy="74" r="36" stroke={secondaryAccent} strokeWidth="0.9" strokeDasharray="2 3" />
            {/* Bottom cupped lotus petals & pond ripples */}
            <path
              d="M32 108C44 118 56 121 70 121C84 121 96 118 108 108C98 122 85 127 70 127C55 127 42 122 32 108Z"
              stroke={primaryStroke}
              strokeWidth="1.4"
              fill={primaryStroke}
              fillOpacity="0.12"
            />
            <path
              d="M42 132H98M54 137H86"
              stroke={secondaryAccent}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </>
        );

      case 'octagon':
        return (
          <>
            {/* Paithani Chamfered Zari Octagon + Peacock Plume Curls */}
            <polygon
              points="46,16 94,16 124,46 124,102 94,132 46,132 16,102 16,46"
              stroke={primaryStroke}
              strokeWidth="2"
            />
            <polygon
              points="49,22 91,22 118,49 118,99 91,126 49,126 22,99 22,49"
              stroke={secondaryAccent}
              strokeWidth="1"
              strokeOpacity="0.8"
            />
            {/* Top peacock crown plumes */}
            <path
              d="M70 6C74 11 72 16 70 16C68 16 66 11 70 6ZM56 13C52 8 44 10 46 16M84 13C88 8 96 10 94 16"
              stroke={secondaryAccent}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Corner zari dots */}
            <circle cx="70" cy="11" r="2" fill={secondaryAccent} />
            <circle cx="70" cy="136" r="2" fill={secondaryAccent} />
          </>
        );

      case 'wreath':
        return (
          <>
            {/* Haldi marigold ring & mango leaves */}
            <circle cx="70" cy="74" r="46" stroke={primaryStroke} strokeWidth="1.5" strokeOpacity="0.7" />
            <circle cx="70" cy="74" r="39" stroke={secondaryAccent} strokeWidth="0.9" strokeDasharray="3 4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 70 + 46 * Math.cos(rad);
              const cy = 74 + 46 * Math.sin(rad);
              return (
                <g key={deg}>
                  <circle cx={cx} cy={cy} r={deg % 90 === 0 ? 5.2 : 3.6} fill={secondaryAccent} fillOpacity="0.88" />
                  <circle cx={cx} cy={cy} r={1.8} fill={primaryStroke} />
                </g>
              );
            })}
            <path d="M58 18L70 11L82 18" stroke={primaryStroke} strokeWidth="1.5" strokeLinecap="round" />
          </>
        );

      case 'halo':
        return (
          <>
            {/* Pichwai scalloped sun-lotus halo & pillars */}
            <circle cx="70" cy="70" r="48" stroke={secondaryAccent} strokeWidth="1.2" strokeDasharray="1.5 5" />
            <path
              d="M28 124V58C28 34 46 18 70 18C94 18 112 34 112 58V124"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path
              d="M35 124V60C35 40 50 25 70 25C90 25 105 40 105 60V124"
              stroke={secondaryAccent}
              strokeWidth="1.1"
            />
            <line x1="22" y1="125" x2="118" y2="125" stroke={primaryStroke} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="70" cy="12" r="3" fill={secondaryAccent} />
          </>
        );

      case 'diamond-deco':
        return (
          <>
            {/* Sheesh Mahal faceted Art-Deco mirror star */}
            <polygon
              points="70,8 128,70 70,132 12,70"
              stroke={primaryStroke}
              strokeWidth="1.7"
            />
            <rect
              x="31"
              y="31"
              width="78"
              height="78"
              stroke={secondaryAccent}
              strokeWidth="1.1"
              strokeOpacity="0.75"
            />
            <polygon
              points="70,18 118,70 70,122 22,70"
              stroke={secondaryAccent}
              strokeWidth="0.9"
              strokeOpacity="0.85"
            />
            {/* Mirror star glint dots */}
            <circle cx="70" cy="8" r="2.2" fill={secondaryAccent} />
            <circle cx="128" cy="70" r="2.2" fill={secondaryAccent} />
            <circle cx="70" cy="132" r="2.2" fill={secondaryAccent} />
            <circle cx="12" cy="70" r="2.2" fill={secondaryAccent} />
          </>
        );

      case 'split-oval':
        return (
          <>
            {/* Ivory Swiss letterpress vertical oval & delicate jasmine stem */}
            <ellipse cx="70" cy="70" rx="42" ry="54" stroke={primaryStroke} strokeWidth="1.4" />
            <ellipse
              cx="70"
              cy="70"
              rx="36"
              ry="48"
              stroke={secondaryAccent}
              strokeWidth="0.85"
              strokeOpacity="0.7"
            />
            {/* Botanical jasmine leaves top-right & bottom-left */}
            <path
              d="M96 28C104 22 111 24 113 30C106 33 100 32 96 28ZM44 112C36 118 29 116 27 110C34 107 40 108 44 112Z"
              stroke={secondaryAccent}
              strokeWidth="1.3"
              fill={secondaryAccent}
              fillOpacity="0.16"
            />
            <line x1="48" y1="92" x2="92" y2="48" stroke={secondaryAccent} strokeWidth="0.9" strokeOpacity="0.6" />
          </>
        );

      case 'diya-arch':
        return (
          <>
            {/* Ghat crescent twilight arch + top earthen diya flame */}
            <path
              d="M70 8C70 8 76 15 76 19C76 22.3 73.3 25 70 25C66.7 25 64 22.3 64 19C64 15 70 8 70 8Z"
              fill={primaryStroke}
            />
            <path d="M58 27H82C80 31 75 33 70 33C65 33 60 31 58 27Z" stroke={primaryStroke} strokeWidth="1.4" />
            <circle cx="70" cy="78" r="41" stroke={primaryStroke} strokeWidth="1.6" />
            <path
              d="M36 105C48 99 58 99 70 105C82 111 92 111 104 105"
              stroke={secondaryAccent}
              strokeWidth="1.2"
              strokeOpacity="0.8"
            />
            <path d="M44 128H96" stroke={primaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          </>
        );

      case 'meenakari-medallion':
        return (
          <>
            {/* A slim, cusped medallion frame in the same heirloom style as the collection. */}
            <path
              d="M70 10C96 18 119 39 119 68C119 96 99 118 70 130C41 118 21 96 21 68C21 39 44 18 70 10Z"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path
              d="M70 17C92 24 112 42 112 68C112 91 94 110 70 122C46 110 28 91 28 68C28 42 48 24 70 17Z"
              stroke={secondaryAccent}
              strokeWidth="0.85"
              strokeOpacity="0.82"
            />

            {/* Mirrored peacock-eye scrolls distinguish this from the other crests. */}
            <path
              d="M48 89C37 80 32 69 36 57C39 48 48 43 55 48C61 53 58 62 52 64C47 66 43 62 45 58C46 56 49 55 51 57M92 89C103 80 108 69 104 57C101 48 92 43 85 48C79 53 82 62 88 64C93 66 97 62 95 58C94 56 91 55 89 57"
              stroke={primaryStroke}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path d="M42 53C46 49 51 50 53 54C51 58 46 59 42 53ZM98 53C94 49 89 50 87 54C89 58 94 59 98 53Z" fill={secondaryAccent} />
            <circle cx="48" cy="54" r="1.4" fill="#F6E6C2" />
            <circle cx="92" cy="54" r="1.4" fill="#F6E6C2" />

            {/* Small sapphire rosette crowns the initials without crowding them. */}
            <path
              d="M70 21L74 29L82 27L79 35L87 39L79 43L82 51L74 49L70 57L66 49L58 51L61 43L53 39L61 35L58 27L66 29Z"
              stroke={primaryStroke}
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <circle cx="70" cy="39" r="2.1" fill="#0B285E" stroke={secondaryAccent} strokeWidth="0.8" />

            {/* Clean center bezel gives A & M the same clear focus as the other monograms. */}
            <ellipse cx="70" cy="76" rx="27" ry="31" stroke={primaryStroke} strokeWidth="1.35" />
            <ellipse cx="70" cy="76" rx="23" ry="27" stroke={secondaryAccent} strokeWidth="0.7" strokeOpacity="0.9" />

            {/* Delicate crown and lotus-tip finish the custom medallion. */}
            <path
              d="M50 17C57 11 64 12 70 18C76 12 83 11 90 17M70 8C73 12 74 15 70 18C66 15 67 12 70 8Z"
              stroke={secondaryAccent}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path d="M70 96C74 102 78 105 84 107C79 113 75 116 70 121C65 116 61 113 56 107C62 105 66 102 70 96Z" stroke={primaryStroke} strokeWidth="1.05" strokeLinejoin="round" />
            <path d="M63 112H77M66 117H74" stroke={secondaryAccent} strokeWidth="0.8" strokeLinecap="round" />

            {/* Tiny enamel studs add a restrained jewel finish. */}
            {[36, 52, 100, 116].map((y) => (
              <g key={y}>
                <circle cx="30" cy={y} r="1.2" fill={primaryStroke} />
                <circle cx="110" cy={y} r="1.2" fill={primaryStroke} />
              </g>
            ))}
          </>
        );

      case 'hex-jaali':
        return (
          <>
            {/* Roshni Hexagon Jaali Shield + Hanging Lantern */}
            <polygon
              points="70,18 116,44 116,96 70,122 24,96 24,44"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <polygon
              points="70,25 109,48 109,92 70,115 31,92 31,48"
              stroke={secondaryAccent}
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            {/* Hanging brass lantern teardrop */}
            <line x1="70" y1="4" x2="70" y2="18" stroke={secondaryAccent} strokeWidth="1.3" />
            <circle cx="70" cy="129" r="3" stroke={secondaryAccent} strokeWidth="1.3" />
            <line x1="70" y1="122" x2="70" y2="126" stroke={secondaryAccent} strokeWidth="1.2" />
          </>
        );

      case 'gopuram':
        return (
          <>
            {/* South Indian tiered Gopuram arch & twin temple bells */}
            <path d="M52 24H88L95 34H45L52 24Z" stroke={secondaryAccent} strokeWidth="1.3" />
            <path d="M62 12H78L84 24H56L62 12Z" stroke={primaryStroke} strokeWidth="1.4" />
            <line x1="70" y1="5" x2="70" y2="12" stroke={secondaryAccent} strokeWidth="1.6" />
            <circle cx="70" cy="5" r="2" fill={primaryStroke} />
            <path
              d="M24 126V52C24 41 34 34 45 34H95C106 34 116 41 116 52V126H24Z"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path
              d="M31 120V54C31 46 38 41 47 41H93C102 41 109 46 109 54V120"
              stroke={secondaryAccent}
              strokeWidth="0.95"
            />
            {/* Swinging bells */}
            <path d="M18 52V64M122 52V64" stroke={secondaryAccent} strokeWidth="1.2" />
            <circle cx="18" cy="67" r="3" fill={secondaryAccent} />
            <circle cx="122" cy="67" r="3" fill={secondaryAccent} />
          </>
        );

      case 'rose-cameo':
        return (
          <>
            {/* Gulab oval cameo with ribbon bow at base */}
            <ellipse cx="70" cy="66" rx="42" ry="48" stroke={primaryStroke} strokeWidth="1.6" />
            <ellipse cx="70" cy="66" rx="36" ry="42" stroke={secondaryAccent} strokeWidth="1" strokeDasharray="2 3" />
            {/* Top damask rose crest */}
            <circle cx="70" cy="18" r="6" fill={secondaryAccent} fillOpacity="0.25" stroke={primaryStroke} strokeWidth="1.3" />
            <circle cx="62" cy="21" r="3.5" stroke={secondaryAccent} strokeWidth="1.1" />
            <circle cx="78" cy="21" r="3.5" stroke={secondaryAccent} strokeWidth="1.1" />
            {/* Ribbon bow at bottom */}
            <path
              d="M70 118C59 112 50 116 52 123C54 129 63 125 70 118ZM70 118C81 112 90 116 88 123C86 129 77 125 70 118ZM66 121L59 135M74 121L81 135"
              stroke={primaryStroke}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        );

      case 'candle-star':
        return (
          <>
            {/* Jashn candle flame atop sunburst halo */}
            <path
              d="M70 5C70 5 74 11 74 14C74 16.5 72.2 18 70 18C67.8 18 66 16.5 66 14C66 11 70 5 70 5Z"
              fill={primaryStroke}
            />
            <rect x="68" y="19" width="4" height="9" rx="1" stroke={secondaryAccent} strokeWidth="1.2" />
            <circle cx="70" cy="78" r="44" stroke={primaryStroke} strokeWidth="1.6" />
            <circle cx="70" cy="78" r="38" stroke={secondaryAccent} strokeWidth="0.9" />
            {[30, 90, 150, 210, 270, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 70 + 44 * Math.cos(rad);
              const y1 = 78 + 44 * Math.sin(rad);
              const x2 = 70 + 51 * Math.cos(rad);
              const y2 = 78 + 51 * Math.sin(rad);
              return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke={secondaryAccent} strokeWidth="1.4" strokeLinecap="round" />;
            })}
          </>
        );

      case 'gift-tag':
        return (
          <>
            {/* Keepsake Tag chamfered corners & grommet */}
            <polygon
              points="40,16 100,16 116,32 116,120 100,132 40,132 24,120 24,32"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <polygon
              points="43,22 97,22 110,35 110,117 97,126 43,126 30,117 30,35"
              stroke={secondaryAccent}
              strokeWidth="1"
            />
            <circle cx="70" cy="29" r="3.5" stroke={primaryStroke} strokeWidth="1.4" />
            <path d="M62 11C66 6 74 6 78 11" stroke={secondaryAccent} strokeWidth="1.3" strokeLinecap="round" />
          </>
        );

      case 'palna':
        return (
          <>
            {/* Painted Sankheda nursery arch & twin ghungroos */}
            <path
              d="M26 122V56C26 31 46 16 70 16C94 16 114 31 114 56V122"
              stroke={primaryStroke}
              strokeWidth="2"
            />
            <path
              d="M33 118V58C33 38 49 23 70 23C91 23 107 38 107 58V118"
              stroke={secondaryAccent}
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
            {/* Hanging cradle arc */}
            <path d="M40 123C55 133 85 133 100 123" stroke={primaryStroke} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="48" cy="128" r="3" fill={secondaryAccent} />
            <circle cx="70" cy="131" r="3.5" fill={primaryStroke} />
            <circle cx="92" cy="128" r="3" fill={secondaryAccent} />
          </>
        );

      case 'crescent':
        return (
          <>
            {/* Chanda Mama Crescent Moon & Starry Ring */}
            <circle cx="70" cy="74" r="44" stroke={primaryStroke} strokeWidth="1.5" strokeOpacity="0.85" />
            <path
              d="M78 16C68 18 62 27 65 36C68 43 76 47 84 44C77 45 71 40 70 33C69 26 73 20 78 16Z"
              fill={primaryStroke}
            />
            {/* Constellations */}
            <path d="M32 34L34 39L39 41L34 43L32 48L30 43L25 41L30 39Z" fill={secondaryAccent} />
            <path d="M108 42L109.5 46L113.5 47.5L109.5 49L108 53L106.5 49L102.5 47.5L106.5 46Z" fill={primaryStroke} />
            <circle cx="70" cy="126" r="2.2" fill={secondaryAccent} />
            <path d="M44 123H96" stroke={secondaryAccent} strokeWidth="1" strokeOpacity="0.65" />
          </>
        );

      case 'flute-feather':
        return (
          <>
            {/* Baal Gopal Peacock Feather Oval + Diagonal Bansuri */}
            <ellipse cx="70" cy="70" rx="40" ry="50" stroke={primaryStroke} strokeWidth="1.6" />
            <ellipse cx="70" cy="70" rx="33" ry="43" stroke={secondaryAccent} strokeWidth="1" strokeOpacity="0.85" />
            {/* Peacock feather crown eye */}
            <ellipse cx="70" cy="22" rx="11" ry="7" stroke={secondaryAccent} strokeWidth="1.3" fill={primaryStroke} fillOpacity="0.16" />
            <circle cx="70" cy="22" r="3" fill={primaryStroke} />
            {/* Golden Bansuri across bottom */}
            <line x1="26" y1="122" x2="114" y2="110" stroke={secondaryAccent} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="54" cy="118" r="1.2" fill={primaryStroke} />
            <circle cx="66" cy="116.5" r="1.2" fill={primaryStroke} />
            <circle cx="78" cy="115" r="1.2" fill={primaryStroke} />
          </>
        );

      case 'kalash':
        return (
          <>
            {/* Shubh Aarti Purna Kalash frame */}
            <path d="M56 26C60 15 80 15 84 26" stroke={secondaryAccent} strokeWidth="1.6" />
            <path d="M48 25L60 31M92 25L80 31M70 10V22" stroke={primaryStroke} strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M52 34H88L82 44C98 52 110 70 106 94C102 116 86 128 70 128C54 128 38 116 34 94C30 70 42 52 58 44L52 34Z"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path d="M44 132H96" stroke={secondaryAccent} strokeWidth="1.5" strokeLinecap="round" />
          </>
        );

      case 'rangoli':
        return (
          <>
            {/* 12-petal dotted Rangoli wheel */}
            <circle cx="70" cy="70" r="46" stroke={primaryStroke} strokeWidth="1.5" />
            <circle cx="70" cy="70" r="36" stroke={secondaryAccent} strokeWidth="1" />
            {[...Array(12)].map((_, i) => {
              const rad = ((i * 30) * Math.PI) / 180;
              const px = 70 + 52 * Math.cos(rad);
              const py = 70 + 52 * Math.sin(rad);
              return <circle key={i} cx={px} cy={py} r={i % 2 === 0 ? 3 : 2} fill={i % 2 === 0 ? primaryStroke : secondaryAccent} />;
            })}
          </>
        );

      case 'payal-arch':
        return (
          <>
            {/* Ladli Kanya gota diamond & hanging payal bells */}
            <path
              d="M28 116V58C28 36 48 20 70 12C92 20 112 36 112 58V116"
              stroke={primaryStroke}
              strokeWidth="1.7"
            />
            <path
              d="M35 112V60C35 42 52 28 70 21C88 28 105 42 105 60V112"
              stroke={secondaryAccent}
              strokeWidth="1"
            />
            {/* Hanging payal pearls */}
            <path d="M36 116C52 126 88 126 104 116" stroke={secondaryAccent} strokeWidth="1.3" />
            {[46, 58, 70, 82, 94].map((x, idx) => (
              <g key={x}>
                <line x1={x} y1="122" x2={x} y2={idx === 2 ? 131 : 128} stroke={secondaryAccent} strokeWidth="1" />
                <circle cx={x} cy={idx === 2 ? 133 : 129.5} r={idx === 2 ? 2.6 : 2} fill={primaryStroke} />
              </g>
            ))}
          </>
        );

      case 'thali':
        return (
          <>
            {/* Devi Kumkum Brass Thali Ring + Mogra Buds + Tilak */}
            <circle cx="70" cy="72" r="46" stroke={primaryStroke} strokeWidth="2.2" />
            <circle cx="70" cy="72" r="40" stroke={secondaryAccent} strokeWidth="1" />
            {[...Array(16)].map((_, i) => {
              const rad = ((i * 22.5) * Math.PI) / 180;
              const bx = 70 + 49 * Math.cos(rad);
              const by = 72 + 49 * Math.sin(rad);
              return <circle key={i} cx={bx} cy={by} r="1.8" fill={secondaryAccent} />;
            })}
            {/* Crimson Kumkum Tilak drop at crown */}
            <path d="M70 9C73 14 73 19 70 21C67 19 67 14 70 9Z" fill={primaryStroke} />
          </>
        );

      case 'chhatri':
        return (
          <>
            {/* Gulab Baisa Jaipur Chhatri Dome & Pearl Latkans */}
            <path
              d="M26 124V56C26 42 40 32 52 24C60 18 66 12 70 7C74 12 80 18 88 24C100 32 114 42 114 56V124"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <line x1="20" y1="54" x2="120" y2="54" stroke={secondaryAccent} strokeWidth="1.1" strokeOpacity="0.65" />
            <circle cx="24" cy="64" r="2.2" fill={secondaryAccent} />
            <circle cx="116" cy="64" r="2.2" fill={secondaryAccent} />
            <path d="M40 124H100" stroke={secondaryAccent} strokeWidth="1.4" />
          </>
        );

      case 'matki':
        return (
          <>
            {/* Kanha Makhan Handi Silhouette */}
            <path d="M40 18Q70 30 100 18" stroke={secondaryAccent} strokeWidth="1.5" />
            <path
              d="M54 34H86L81 42C98 48 108 66 106 88C104 110 88 124 70 124C52 124 36 110 34 88C32 66 42 48 59 42L54 34Z"
              stroke={primaryStroke}
              strokeWidth="1.9"
            />
            <path d="M36 86Q70 98 104 86" stroke={secondaryAccent} strokeWidth="1.1" strokeDasharray="3 3" />
          </>
        );

      case 'surya':
        return (
          <>
            {/* Veer Balak 16-Ray Surya Sunburst Shield */}
            <circle cx="70" cy="70" r="39" stroke={primaryStroke} strokeWidth="1.8" />
            <circle cx="70" cy="70" r="33" stroke={secondaryAccent} strokeWidth="1" />
            {[...Array(16)].map((_, i) => {
              const rad = ((i * 22.5) * Math.PI) / 180;
              const r1 = 41;
              const r2 = i % 2 === 0 ? 56 : 49;
              return (
                <line
                  key={i}
                  x1={70 + r1 * Math.cos(rad)}
                  y1={70 + r1 * Math.sin(rad)}
                  x2={70 + r2 * Math.cos(rad)}
                  y2={70 + r2 * Math.sin(rad)}
                  stroke={i % 2 === 0 ? primaryStroke : secondaryAccent}
                  strokeWidth={i % 2 === 0 ? '2' : '1.2'}
                  strokeLinecap="round"
                />
              );
            })}
          </>
        );

      case 'modak-arch':
        return (
          <>
            {/* Ganesh Aashish Modak Finial & Temple Bells Arch */}
            <path
              d="M70 7C75 14 80 20 80 24C80 28 75 30 70 30C65 30 60 28 60 24C60 20 65 14 70 7Z"
              stroke={secondaryAccent}
              strokeWidth="1.5"
              fill={secondaryAccent}
              fillOpacity="0.18"
            />
            <path
              d="M24 128V62C24 44 42 32 70 32C98 32 116 44 116 62V128H24Z"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path d="M32 121V64C32 50 48 40 70 40C92 40 108 50 108 64V121" stroke={secondaryAccent} strokeWidth="1" />
          </>
        );

      case 'signet':
        return (
          <>
            {/* Kohinoor Imperial Bevelled Signet Crest */}
            <polygon
              points="46,20 94,20 120,46 120,96 94,124 46,124 20,96 20,46"
              stroke={secondaryAccent}
              strokeWidth="2.1"
            />
            <polygon
              points="49,26 91,26 113,49 113,93 91,118 49,118 27,93 27,49"
              stroke={primaryStroke}
              strokeWidth="1"
            />
            {/* Royal Crown 3-point Finial */}
            <path
              d="M54 18L60 8L70 14L80 8L86 18Z"
              stroke={secondaryAccent}
              strokeWidth="1.4"
              fill={secondaryAccent}
              fillOpacity="0.22"
            />
          </>
        );

      case 'shikhar':
        if (meta.themeId === 'vrindavan-mandir-walk-in') {
          return (
            <g transform="scale(1.94 1.65)">
              {/* Match the Deep-Shikhar crest used on the invitation card */}
              <circle cx="36" cy="8" r="3" fill={secondaryAccent} />
              <path d="M36 1v3M30 8h-3M45 8h-3" stroke={secondaryAccent} strokeWidth="1" strokeLinecap="round" />
              <path
                d="M10 69V39c0-8 8-9 11-17 3-8 10-9 15-15 5 6 12 7 15 15 3 8 11 9 11 17v30"
                stroke={primaryStroke}
                strokeWidth="1.35"
              />
              <path
                d="M16 69V41c0-6 7-7 10-14 2-5 7-7 10-10 3 3 8 5 10 10 3 7 10 8 10 14v28"
                stroke={secondaryAccent}
                strokeWidth="1"
              />
              <path
                d="M22 69V48c0-8 6-11 14-17 8 6 14 9 14 17v21"
                stroke={primaryStroke}
                strokeWidth="1.35"
              />
              <path d="M22 73q6-4 14-4t14 4M28 76q8-3 16 0" stroke={secondaryAccent} strokeWidth="1" />
              <path d="M7 73q5-1 8-4 2 4 0 7-4 1-8-3ZM65 73q-5-1-8-4-2 4 0 7 4 1 8-3Z" stroke={secondaryAccent} strokeWidth="1" />
              <circle cx="7" cy="73" r="1.3" fill={secondaryAccent} />
              <circle cx="65" cy="73" r="1.3" fill={secondaryAccent} />
              <text
                x="36"
                y="59"
                textAnchor="middle"
                fill="#8f303a"
                fontFamily="EditorialSerif, Georgia, serif"
                fontSize="12"
                fontStyle="italic"
                letterSpacing="0.5"
              >
                {gChar}{bChar}
              </text>
            </g>
          );
        }
        return (
          <>
            {/* Vrindavan Double-Cusp Braj Mandir & Jasmine Buds */}
            <path
              d="M24 128V60C24 46 36 42 40 32C46 22 60 19 70 10C80 19 94 22 100 32C104 42 116 46 116 60V128"
              stroke={primaryStroke}
              strokeWidth="1.9"
            />
            <path
              d="M32 128V62C32 51 42 48 46 39C51 30 62 28 70 20C78 28 89 30 94 39C98 48 108 51 108 62V128"
              stroke={secondaryAccent}
              strokeWidth="1"
            />
            <circle cx="70" cy="6" r="2.5" fill={secondaryAccent} />
            <circle cx="24" cy="131" r="2.5" fill={secondaryAccent} />
            <circle cx="116" cy="131" r="2.5" fill={secondaryAccent} />
          </>
        );

      case 'bandhani-diamond':
        return (
          <>
            {/* Kesariya Tilted Bandhani Diamond & Dotted Tie-Dye Border */}
            <polygon points="70,12 128,70 70,128 12,70" stroke={primaryStroke} strokeWidth="2" />
            <polygon
              points="70,22 118,70 70,118 22,70"
              stroke={secondaryAccent}
              strokeWidth="1.2"
              strokeDasharray="2 3"
            />
            {/* Corner Bandhani dots */}
            <circle cx="70" cy="12" r="3" fill={secondaryAccent} />
            <circle cx="128" cy="70" r="3" fill={secondaryAccent} />
            <circle cx="70" cy="128" r="3" fill={secondaryAccent} />
            <circle cx="12" cy="70" r="3" fill={secondaryAccent} />
          </>
        );

      case 'kolam':
        return (
          <>
            {/* Pattu Zari Interlaced Tamil Kolam Frame */}
            <rect x="26" y="26" width="88" height="88" rx="18" stroke={primaryStroke} strokeWidth="1.7" />
            <rect
              x="26"
              y="26"
              width="88"
              height="88"
              rx="18"
              transform="rotate(45 70 70)"
              stroke={secondaryAccent}
              strokeWidth="1.3"
            />
            <circle cx="70" cy="14" r="2.2" fill={primaryStroke} />
            <circle cx="70" cy="126" r="2.2" fill={primaryStroke} />
            <circle cx="14" cy="70" r="2.2" fill={primaryStroke} />
            <circle cx="126" cy="70" r="2.2" fill={primaryStroke} />
          </>
        );

      case 'rub-el-hizb':
        return (
          <>
            {/* Mehr 8-Point Rub-el-Hizb Geometric Star */}
            <rect x="30" y="30" width="80" height="80" stroke={primaryStroke} strokeWidth="1.6" />
            <rect
              x="30"
              y="30"
              width="80"
              height="80"
              transform="rotate(45 70 70)"
              stroke={secondaryAccent}
              strokeWidth="1.5"
            />
            <circle cx="70" cy="70" r="33" stroke={secondaryAccent} strokeWidth="0.9" strokeOpacity="0.65" />
            {/* Hanging pearl drop */}
            <line x1="70" y1="126" x2="70" y2="133" stroke={secondaryAccent} strokeWidth="1.2" />
            <circle cx="70" cy="135" r="2.2" fill={primaryStroke} />
          </>
        );

      case 'kalgi-oval':
        return (
          <>
            {/* Kalgi Sovereign Sarpech Plume & Anand Karaj Oval */}
            <path
              d="M70 4C79 9 84 19 77 26C73 22 70 20 70 20C70 20 67 22 63 26C56 19 61 9 70 4Z"
              stroke={secondaryAccent}
              strokeWidth="1.4"
              fill={secondaryAccent}
              fillOpacity="0.2"
            />
            <path d="M58 17C53 12 45 14 48 22M82 17C87 12 95 14 92 22" stroke={primaryStroke} strokeWidth="1.3" strokeLinecap="round" />
            <ellipse cx="70" cy="78" rx="42" ry="48" stroke={primaryStroke} strokeWidth="1.8" />
            <ellipse cx="70" cy="78" rx="35" ry="41" stroke={secondaryAccent} strokeWidth="1" />
          </>
        );

      case 'olive-arch':
        return (
          <>
            {/* Bellissimo Mediterranean Arch & Olive/Bougainvillea Sprig */}
            <path
              d="M28 126V60C28 36 46 20 70 20C94 20 112 36 112 60V126"
              stroke={primaryStroke}
              strokeWidth="1.5"
            />
            <path d="M22 126H118" stroke={secondaryAccent} strokeWidth="1.2" strokeLinecap="round" />
            {/* Olive leaf sprig on left arch */}
            <path
              d="M28 52C20 45 20 35 28 30C33 37 33 46 28 52ZM112 52C120 45 120 35 112 30C107 37 107 46 112 52Z"
              stroke={secondaryAccent}
              strokeWidth="1.3"
              fill={secondaryAccent}
              fillOpacity="0.2"
            />
            <circle cx="70" cy="14" r="3" fill={primaryStroke} />
          </>
        );



      case 'patrika-katha-crest':
        return (
          <>
            {/* Jaipur paper-patrika scalloped seal with a chhatri crown */}
            <path d="M70 7L77 15L87 13L91 23L102 24L103 35L114 40L110 51L120 59L112 69L120 80L109 88L112 100L100 105L99 117L87 117L80 129L70 122L60 129L53 117L41 117L40 105L28 100L31 88L20 80L28 69L20 59L30 51L26 40L37 35L38 24L49 23L53 13L63 15Z" stroke={primaryStroke} strokeWidth="1.7" fill="none" />
            <path d="M70 15L76 22L86 20L89 30L100 32L99 43L109 48L104 58L113 67L106 75L112 84L102 91L104 101L94 105L92 115L82 113L76 122L70 116L64 122L58 113L48 115L46 105L36 101L38 91L28 84L34 75L27 67L36 58L31 48L41 43L40 32L51 30L54 20L64 22Z" stroke={secondaryAccent} strokeWidth="1" fill="none" strokeDasharray="2 2" />
            <path d="M59 19V12Q59 5 70 3Q81 5 81 12V19M64 14H76M62 19H78" stroke={secondaryAccent} strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <path d="M70 126C74 131 78 133 76 138C73 136 70 135 70 135C70 135 67 136 64 138C62 133 66 131 70 126Z" stroke={primaryStroke} strokeWidth="1.2" fill={secondaryAccent} fillOpacity="0.18" />
          </>
        );

      case 'jharokha':
      default:
        return (
          <>
            {/* Classic Mewar Cusped Jharokha Portal */}
            <path
              d="M20 130V58C20 48 28 44 28 36C28 28 38 25 42 18C47 10 61 10 70 4C79 10 93 10 98 18C102 25 112 28 112 36C112 44 120 48 120 58V130H20Z"
              stroke={primaryStroke}
              strokeWidth="1.8"
            />
            <path
              d="M28 122V60C28 52 35 48 35 41C35 34 44 31 48 25C52 18 63 18 70 13C77 18 88 18 92 25C96 31 105 34 105 41C105 48 112 52 112 60V122H28Z"
              stroke={secondaryAccent}
              strokeWidth="0.95"
              strokeOpacity="0.75"
            />
            <circle cx="70" cy="4" r="2.4" fill={secondaryAccent} />
            <path d="M50 130H90M64 135H76" stroke={secondaryAccent} strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
    }
  };

  // Typography composition customized per monogram layout (sized cleanly inside inner SVG frame)
  const mainTextSize =
    size === 'sm'
      ? 'text-[9.5px]'
      : size === 'xl'
        ? 'text-[24px]'
        : size === 'lg'
          ? 'text-[19px]'
          : 'text-[13px]';

  const stackedTextSize =
    size === 'sm'
      ? 'text-[9px]'
      : size === 'xl'
        ? 'text-[22px]'
        : size === 'lg'
          ? 'text-[17px]'
          : 'text-[11.5px]';

  const renderInitials = () => {
    // Celebrant + Om / Star layout (single primary celebrant monogram)
    if (isSymbolicSecond) {
      return (
        <div className="flex flex-col items-center justify-center leading-none pt-1">
          <span
            style={{ color: letterColor }}
            className={`${meta.fontClass} font-semibold tracking-wider ${
              size === 'sm'
                ? 'text-[14px]'
                : size === 'xl'
                  ? 'text-[34px]'
                  : size === 'lg'
                    ? 'text-[26px]'
                    : 'text-[18px]'
            }`}
          >
            {gChar}
          </span>
          <span
            style={{ color: ampersandColor }}
            className={`mt-0.5 ${
              size === 'sm' ? 'text-[8px]' : size === 'lg' || size === 'xl' ? 'text-[12px]' : 'text-[9.5px]'
            }`}
          >
            {bChar}
          </span>
        </div>
      );
    }

    if (meta.themeId === 'vrindavan-mandir-walk-in') {
      return null;
    }

    switch (meta.layout) {
      case 'stacked':
        return (
          <div className={`flex flex-col items-center justify-center leading-[0.9] pt-1 ${meta.fontClass}`}>
            <span style={{ color: letterColor }} className={`${stackedTextSize} font-semibold`}>
              {gChar}
            </span>
            <span
              style={{ color: ampersandColor }}
              className={`italic my-[1px] ${
                size === 'sm' ? 'text-[7px]' : size === 'lg' || size === 'xl' ? 'text-[11px]' : 'text-[8.5px]'
              }`}
            >
              &amp;
            </span>
            <span style={{ color: letterColor }} className={`${stackedTextSize} font-semibold`}>
              {bChar}
            </span>
          </div>
        );

      case 'diagonal-split':
        return (
          <div className={`relative flex items-center justify-center ${meta.fontClass} pt-0.5`}>
            <span
              style={{ color: letterColor }}
              className={`${stackedTextSize} font-semibold -translate-y-1.5 -translate-x-0.5`}
            >
              {gChar}
            </span>
            <span
              style={{ color: ampersandColor }}
              className={`mx-0.5 opacity-80 ${
                size === 'sm' ? 'text-[10px]' : size === 'xl' ? 'text-[24px]' : size === 'lg' ? 'text-[19px]' : 'text-[13px]'
              }`}
            >
              /
            </span>
            <span
              style={{ color: letterColor }}
              className={`${stackedTextSize} font-semibold translate-y-1.5 translate-x-0.5`}
            >
              {bChar}
            </span>
          </div>
        );

      case 'interlocked':
        return (
          <div className={`relative flex items-center justify-center ${meta.fontClass} pt-1`}>
            <span
              style={{ color: letterColor }}
              className={`${mainTextSize} font-semibold -translate-y-0.5`}
            >
              {gChar}
            </span>
            <span
              style={{ color: ampersandColor }}
              className={`italic -mx-0.5 opacity-85 ${
                size === 'sm' ? 'text-[8px]' : size === 'xl' ? 'text-[15px]' : size === 'lg' ? 'text-[12px]' : 'text-[9px]'
              }`}
            >
              &amp;
            </span>
            <span
              style={{ color: letterColor }}
              className={`${mainTextSize} font-semibold translate-y-1`}
            >
              {bChar}
            </span>
          </div>
        );

      case 'orbital-crown':
        return (
          <div className={`flex items-baseline justify-center ${meta.fontClass} pt-1.5 tracking-wide`}>
            <span style={{ color: letterColor }} className={`${mainTextSize} font-semibold`}>
              {gChar}
            </span>
            <span
              style={{ color: ampersandColor }}
              className="mx-[2px] text-[0.7em] font-display italic opacity-90"
            >
              ·
            </span>
            <span style={{ color: letterColor }} className={`${mainTextSize} font-semibold`}>
              {bChar}
            </span>
          </div>
        );

      case 'inline-serif':
      default:
        return (
          <div className={`flex items-center justify-center ${meta.fontClass} pt-1.5 tracking-normal`}>
            <span style={{ color: letterColor }} className={`${mainTextSize} font-semibold leading-none`}>
              {gChar}
            </span>
            <span
              style={{ color: ampersandColor }}
              className="mx-[2px] text-[0.68em] opacity-85 font-display italic leading-none"
            >
              &amp;
            </span>
            <span style={{ color: letterColor }} className={`${mainTextSize} font-semibold leading-none`}>
              {bChar}
            </span>
          </div>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center ${dimensions} select-none ${className}`}
      title={meta.styleName}
    >
      <svg
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        {renderFrameSvg()}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-[22%] pt-[6%]">
        {renderInitials()}
      </div>
    </div>
  );
};
