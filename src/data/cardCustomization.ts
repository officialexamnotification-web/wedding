import { InviteTheme, STUDIO_THEMES } from './studioData';
import { resolveCloudflareMediaUrl } from '../utils/cloudflareMediaUrls';
import { deflateSync, inflateSync } from 'fflate';
import { ceremonyTarget } from '../utils/ceremonyDates';
import {
  BABY_BIRTHDAY_CEREMONIES,
  BIRTHDAY_CEREMONIES,
  CEREMONIES,
  COUPLE_DEFAULTS,
  CeremonyItem,
  HINDU_BIRTHDAY_CEREMONIES,
  HINDU_BOY_BIRTHDAY_CEREMONIES,
  HINDU_GIRL_BIRTHDAY_CEREMONIES,
  PAITHANI_CEREMONIES,
  HERO_COURTYARD_IMAGE,
  HAVELI_DOORS_IMAGE,
  GENDA_COURTYARD_OPEN_IMAGE,
  ROSHNI_MANDAP_OPEN_IMAGE,
  TEMPLE_SANCTUM_OPEN_IMAGE,
  GULAB_GARDEN_OPEN_IMAGE,
  PAITHANI_COURTYARD_OPEN_IMAGE,
  BIRTHDAY_CAKE_LIT_IMAGE,
  BIRTHDAY_SOIREE_OPEN_IMAGE,
  BIRTHDAY_GARDEN_OPEN_IMAGE,
  INDIAN_BABY_COURTYARD_OPEN_IMAGE,
  SHUBH_AARTI_OPEN_IMAGE,
  LADLI_KANYA_OPEN_IMAGE,
  KANHA_MAKHAN_OPEN_IMAGE,
  KOHINOOR_OPEN_IMAGE,
  VRINDAVAN_OPEN_IMAGE,
  KESARIYA_OPEN_IMAGE,
  PATTU_MANDAP_OPEN_IMAGE,
  MEHR_OPEN_IMAGE,
  KALGI_OPEN_IMAGE,
  SAGE_BUNNY_OPEN_IMAGE,
  BURGUNDY_PAISLEY_OPEN_IMAGE,
  MAROON_RAJHANS_OPEN_IMAGE,
  PURPLE_FILIGREE_OPEN_IMAGE,
  NAVY_SILVER_OPEN_IMAGE,
} from './weddingData';

export type CardSectionKey =
  | 'note'
  | 'scratch'
  | 'formal'
  | 'timeline'
  | 'countdown'
  | 'map'
  | 'swatches'
  | 'elders'
  | 'song'
  | 'rsvp';

export interface CustomEventItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi?: string;
  dateEn: string;
  dateHi: string;
  time: string;
  venueEn: string;
  venueHi: string;
  attireEn: string;
  attireHi: string;
  accentHex: string;
  image: string;
  imageAlt: string;
  swatchColors: string[];
}

export type CardLanguageMode = 'both' | 'en' | 'hi';

export interface CardCustomization {
  themeId: string;
  primaryName: string;
  primaryNameHi?: string;
  partnerName: string;
  partnerNameHi?: string;
  milestoneLabel: string;
  milestoneLabelHi?: string;
  dateLabel: string;
  dateLabelHi?: string;
  targetIsoDate: string;
  kavadPropNames?: Record<string, string>;
  departureCode?: string;
  destinationCode?: string;
  cityLabel: string;
  cityLabelHi?: string;
  venueName: string;
  venueNameHi?: string;
  venueMapUrl?: string;
  directionsNote: string;
  directionsNoteHi?: string;
  personalNoteEn: string;
  personalNoteHi: string;
  parentsBlessingEn: string;
  parentsBlessingHi: string;
  groomParentsEn?: string;
  groomParentsHi?: string;
  brideParentsEn?: string;
  brideParentsHi?: string;
  weddingHashtag?: string;
  littleOnesLineEn?: string;
  littleOnesLineHi?: string;
  littleOnesNamesEn?: string;
  littleOnesNamesHi?: string;
  couplePhotoUrl?: string;
  songTitle: string;
  songAudioKey?: string;
  songUrl?: string;
  songFileName?: string;
  songPresetId?: 'default' | 'shehnai' | 'bansuri' | 'dholak' | 'temple' | 'lullaby';
  customCoverImage?: string;
  rsvpDeadline: string;
  rsvpDeadlineHi?: string;
  rsvpWhatsapp: string;
  shagunUpi?: string;
  shagunEnabled?: boolean;
  familySide?: 'groom-first' | 'bride-first';
  cardLangMode?: CardLanguageMode;
  editorInputLang?: 'en' | 'hi';
  enabledSections: Record<CardSectionKey, boolean>;
  events: CustomEventItem[];
  updatedAt?: number;
}

export const SECTION_META: {
  key: CardSectionKey;
  label: string;
  labelHi: string;
  description: string;
}[] = [
  {
    key: 'note',
    label: 'Welcome Note & Quote',
    labelHi: 'स्वागत संदेश',
    description: 'Opening invitation prose & poetic blessing line',
  },
  {
    key: 'scratch',
    label: 'Gold Foil Scratch Date',
    labelHi: 'स्क्रैच तारीख कार्ड',
    description: 'Interactive coin/finger scratch-to-reveal date card',
  },
  {
    key: 'formal',
    label: 'Formal Arch / Monogram',
    labelHi: 'औपचारिक निमंत्रण पत्र',
    description: 'Traditional crest card with names, dates & city',
  },
  {
    key: 'timeline',
    label: 'Events & Functions List',
    labelHi: 'कार्यक्रम समय-सारणी',
    description: 'Ceremony photos, timings, venues & Add to Calendar (.ics)',
  },
  {
    key: 'countdown',
    label: 'Live Countdown Timer',
    labelHi: 'लाइव काउंटडाउन घड़ी',
    description: 'Days, hours, minutes & seconds ticking to your date',
  },
  {
    key: 'swatches',
    label: 'Wardrobe / Dress Palette',
    labelHi: 'परिधान रंग गाइड',
    description: 'Color swatches & dress code hints for each function',
  },
  {
    key: 'map',
    label: 'Venue & Travel Directions',
    labelHi: 'स्थल व मार्ग निर्देश',
    description: 'Address card, airport/landmark directions & Google Maps',
  },
  {
    key: 'elders',
    label: 'Family & Elders Blessings',
    labelHi: 'माता-पिता व बड़ों का आशीर्वाद',
    description: 'Parents, grandparents & host family blessing block',
  },
  {
    key: 'song',
    label: 'Ambient Music Player',
    labelHi: 'संगीत प्लेयर',
    description: 'Play/pause ceremonial chime & track banner',
  },
  {
    key: 'rsvp',
    label: 'Interactive Guest RSVP',
    labelHi: 'अतिथि RSVP फ़ॉर्म',
    description: 'Guest headcount, event selector & WhatsApp reply button',
  },
];

export const CURATED_EVENT_PHOTOS: { label: string; src: string }[] = [
  { label: 'Dusk Courtyard', src: HERO_COURTYARD_IMAGE },
  { label: 'Haveli Doors', src: HAVELI_DOORS_IMAGE },
  { label: 'Marigold Haldi', src: GENDA_COURTYARD_OPEN_IMAGE },
  { label: 'Paithani Wada', src: PAITHANI_COURTYARD_OPEN_IMAGE },
  { label: 'Jasmine Mandap', src: ROSHNI_MANDAP_OPEN_IMAGE },
  { label: 'Temple Sanctum', src: TEMPLE_SANCTUM_OPEN_IMAGE },
  { label: 'Rose Fountain', src: GULAB_GARDEN_OPEN_IMAGE },
  { label: 'Candle Cake', src: BIRTHDAY_CAKE_LIT_IMAGE },
  { label: 'Soiree Table', src: BIRTHDAY_SOIREE_OPEN_IMAGE },
  { label: 'Garden Party', src: BIRTHDAY_GARDEN_OPEN_IMAGE },
  { label: 'Baby Palna', src: INDIAN_BABY_COURTYARD_OPEN_IMAGE },
  { label: 'Mandir Aarti', src: SHUBH_AARTI_OPEN_IMAGE },
  { label: 'Lotus Jhula', src: LADLI_KANYA_OPEN_IMAGE },
  { label: 'Kanha Courtyard', src: KANHA_MAKHAN_OPEN_IMAGE },
  { label: 'Kohinoor Darbar', src: KOHINOOR_OPEN_IMAGE },
  { label: 'Vrindavan Mandir', src: VRINDAVAN_OPEN_IMAGE },
  { label: 'Jaipur Terrace', src: KESARIYA_OPEN_IMAGE },
  { label: 'Pattu Mandapam', src: PATTU_MANDAP_OPEN_IMAGE },
  { label: 'Mehr Charbagh', src: MEHR_OPEN_IMAGE },
  { label: 'Kalgi Sarovar', src: KALGI_OPEN_IMAGE },
  { label: 'Sage Garden Birthday', src: SAGE_BUNNY_OPEN_IMAGE },
  { label: 'Burgundy Paisley Darbar', src: BURGUNDY_PAISLEY_OPEN_IMAGE },
  { label: 'Maroon Rajhans Mandap', src: MAROON_RAJHANS_OPEN_IMAGE },
  { label: 'Purple Filigree Palace', src: PURPLE_FILIGREE_OPEN_IMAGE },
  { label: 'Navy Silver Sangeet', src: NAVY_SILVER_OPEN_IMAGE },
];

export function getBaseCeremoniesForTheme(theme: InviteTheme): CeremonyItem[] {
  const isBirthday = theme.celebrationType === 'birthday';
  const isBabyBirthday = theme.birthdayFlavor === 'baby';
  const isHinduBirthday = theme.birthdayFlavor === 'hindu';
  const isGirlHindu = isHinduBirthday && theme.birthdayGender === 'girl';
  const isBoyHindu = isHinduBirthday && theme.birthdayGender === 'boy';

  if (isGirlHindu) return HINDU_GIRL_BIRTHDAY_CEREMONIES;
  if (isBoyHindu) return HINDU_BOY_BIRTHDAY_CEREMONIES;
  if (isHinduBirthday) return HINDU_BIRTHDAY_CEREMONIES;
  if (isBabyBirthday) return BABY_BIRTHDAY_CEREMONIES;
  if (isBirthday) return BIRTHDAY_CEREMONIES;
  if (theme.id === 'paithani') return PAITHANI_CEREMONIES;
  return CEREMONIES;
}

export function countdownEventId(theme: InviteTheme) {
  if (theme.id === 'dilli-bioscope') return 'bio-vivah';
  if (theme.id === 'utsav-pustika') return 'swarna-vivah';
  if (theme.id === 'devbhoomi-sangam') return 'devbhoomi-wedding';
  if (theme.standalonePagePath) return null;
  // Birthday schedules reuse the wedding IDs. The first slot is the welcome.
  if (theme.celebrationType === 'birthday') return 'haldi';
  return theme.id === 'sheesh-mahal' ? 'sangeet' : 'pheras';
}

export function defaultCountdownTarget(theme: InviteTheme): string {
  switch (theme.id) {
    case 'shubho-drishti': return '2027-01-24T19:15';
    case 'tides-of-love-goa': return '2027-02-06T17:30';
    case 'vrindavan-mandir-walk-in': return '2027-02-14T19:00';
    case 'dilli-bioscope': return '2027-11-22T18:45';
    case 'kavad-e-ishq': return '2027-02-14T18:45';
    case 'shahi-shaadi-express':
    case 'utsav-pustika': return '2027-11-22T19:00';
    case 'devbhoomi-sangam': return '2027-11-22T09:30';
    case 'kaagaz-paper-walk': return '2027-11-19T11:00';
  }
  const event = getBaseCeremoniesForTheme(theme).find(c => c.id === countdownEventId(theme));
  return (event && ceremonyTarget(event.date.en, event.time)) || COUPLE_DEFAULTS.targetIsoDate.slice(0, 16);
}

function getStandaloneThemeEvents(themeId: string): CustomEventItem[] | null {
  const makeEvent = (
    id: string, titleEn: string, titleHi: string, subtitleEn: string,
    dateEn: string, dateHi: string, time: string, venueEn: string, venueHi: string,
    attireEn: string, accentHex: string, image: string, imageAlt: string,
    swatchColors: string[],
  ): CustomEventItem => ({
    id, titleEn, titleHi, subtitleEn, dateEn, dateHi, time, venueEn, venueHi,
    attireEn, attireHi: '', accentHex, image: resolveCloudflareMediaUrl(image), imageAlt, swatchColors,
  });

  if (themeId === 'vrindavan-mandir-walk-in') return [
    makeEvent('vrindavan-mehendi', 'Mehendi', 'मेहंदी', 'Green and sunlit courtyard celebration', '12 February 2027', '12 फ़रवरी 2027', '4:00 PM', 'The Haveli Courtyard', 'हवेली प्रांगण', 'Floral festive attire', '#315d45', '/cards/vrindavan-mandir-walk-in/assets/img_card_mehendi.webp', 'Mehendi celebration in a flower-filled Vrindavan courtyard', ['#315d45', '#d98924', '#f3e4c7']),
    makeEvent('vrindavan-sangeet', 'Sangeet', 'संगीत', 'An evening of music and dancing', '13 February 2027', '13 फ़रवरी 2027', '7:30 PM', 'The Mandap Terrace', 'मंडप टेरेस', 'Jewel tones and festive sparkle', '#9c3541', '/cards/vrindavan-mandir-walk-in/assets/img_card_sangeet.webp', 'Evening sangeet at a decorated Vrindavan mandap terrace', ['#9c3541', '#d9ae5f', '#315d45']),
    makeEvent('vrindavan-wedding', 'Wedding & Pheras', 'विवाह एवं फेरे', 'Sacred pheras and family dinner', '14 February 2027', '14 फ़रवरी 2027', '7:00 PM', 'Prem Mandir Marg', 'प्रेम मंदिर मार्ग', 'Traditional wedding attire', '#87313a', '/cards/vrindavan-mandir-walk-in/assets/img_card_wedding.webp', 'Flower-decked wedding mandap for a sacred Vrindavan ceremony', ['#87313a', '#d9ae5f', '#315d45']),
  ];
  if (themeId === 'tides-of-love-goa') return [
    makeEvent('goa-welcome', 'Welcome by the Sea', 'समुद्र तट पर स्वागत', 'A relaxed family gathering beside the shore', '5 February 2027', '5 फ़रवरी 2027', 'Evening', 'Goa shoreline', 'गोवा समुद्र तट', 'Coastal festive attire', '#4a7d6d', '/cards/tides-of-love-goa/assets/img_beach_tile_2.webp', 'Palm-lined Goa beach for the welcome gathering', ['#4a7d6d', '#d7c9aa', '#d6aa63']),
    makeEvent('goa-sunset-vows', 'Sunset Vows', 'सूर्यास्त के समय विवाह', 'A ceremony as the sun meets the sea', '6 February 2027', '6 फ़रवरी 2027', 'Ceremony time to follow', 'Beachside ceremony', 'समुद्र तट समारोह स्थल', 'Beach-formal attire', '#c96f5c', '/cards/tides-of-love-goa/assets/img_beach_tile_3.webp', 'Warm sunset over the beach for the wedding vows', ['#c96f5c', '#4a7d6d', '#d6aa63']),
    makeEvent('goa-palms-dinner', 'Dinner Under the Palms', 'ताड़ के पेड़ों के नीचे रात्रिभोज', 'An intimate celebration dinner by the water', '6 February 2027', '6 फ़रवरी 2027', 'Evening', 'Palm canopy by the sea', 'समुद्र तट का ताड़ मंडप', 'Tropical evening attire', '#d6aa63', '/cards/tides-of-love-goa/assets/img_beach_canopy.webp', 'Palm canopy arranged for a seaside celebration dinner', ['#d6aa63', '#4a7d6d', '#d7c9aa']),
  ];
  if (themeId === 'shubho-drishti') return [
    makeEvent('shubho-gaye-holud', 'Gaye Holud', 'গায়ে হলুদ', 'Turmeric blessings and a bright family welcome', '23 January 2027', '২৩ জানুয়ারি ২০২৭', '8:00 AM', 'Rajbari Bawali Courtyard', 'রাজবাড়ি বাওয়ালি প্রাঙ্গণ', 'Yellow and ivory traditional attire', '#9A7B35', 'https://wedding-media-3ks.pages.dev/cards/shubho-drishti/assets/art-holud.jpg', 'Golden Gaye Holud celebration in a Bengali courtyard', ['#9A7B35', '#E3BB55', '#F7E9C8']),
    makeEvent('shubho-biye', 'Biye', 'শুভ বিবাহ', 'A traditional Bengali wedding beneath the chhadnatala', '24 January 2027', '২৪ জানুয়ারি ২০২৭', '7:15 PM', 'Rajbari Bawali Courtyard', 'রাজবাড়ি বাওয়ালি প্রাঙ্গণ', 'Bengali wedding attire', '#9C1B24', 'https://wedding-media-3ks.pages.dev/cards/shubho-drishti/assets/art-biye.jpg', 'Bride and groom at a traditional Bengali wedding ceremony', ['#9C1B24', '#B8893A', '#F7E9C8']),
    makeEvent('shubho-bou-bhaat', 'Bou Bhaat', 'বউ ভাত', 'A warm reception hosted by the newlyweds’ family', '26 January 2027', '২৬ জানুয়ারি ২০২৭', '7:30 PM', 'The Banerjee Family Courtyard', 'ব্যানার্জী পরিবারের প্রাঙ্গণ', 'Festive Bengali attire', '#9E4B28', 'https://wedding-media-3ks.pages.dev/cards/shubho-drishti/assets/art-boubhaat.jpg', 'Bengali Bou Bhaat reception and family celebration', ['#9E4B28', '#D3A456', '#F7E9C8']),
  ];
  if (themeId === 'dilli-bioscope') return [
    { ...makeEvent("bio-haldi", "Haldi & Kanku Tilak", "हल्दी एवं कंकू तिलक", "", "20 Nov 2027", "शनिवार, 20 नवंबर 2027", "11:00 AM Onwards", "Surya Chowk Haveli, Old Delhi", "सूर्य चौक हवेली, पुरानी दिल्ली", "Turmeric Gold & Crimson", "#E8A81E", "https://dilli45.wedding-media-3ks.pages.dev/assets/reel_1_haldi.jpg", "Haldi & Kanku Tilak", ["#E8A81E","#C9441E","#FCF1D5"]), attireHi: "हल्दी स्वर्ण एवं सिंदूरी" },
    { ...makeEvent("bio-mehendi", "Mehendi & Floral Jhoola", "मेहंदी एवं पुष्प झूला", "", "21 Nov 2027", "रविवार, 21 नवंबर 2027", "1:30 PM to 4:30 PM", "Bageecha Emerald Lawn", "बगीचा पन्ना प्रांगण", "Emerald Green & Rose", "#1E6B47", "https://dilli45.wedding-media-3ks.pages.dev/assets/reel_2_mehendi.jpg", "Mehendi & Floral Jhoola", ["#1E6B47","#D85A82","#F0C765"]), attireHi: "पन्ना हरा एवं गुलाबी" },
    { ...makeEvent("bio-sangeet", "Sangeet & Gramophone Night", "संगीत एवं ग्रामोफ़ोन महफ़िल", "", "21 Nov 2027", "रविवार, 21 नवंबर 2027", "7:30 PM Onwards", "Chandra Darbar Hall", "चंद्र दरबार हॉल", "Peacock Indigo & Zari Gold", "#1B2D63", "https://dilli45.wedding-media-3ks.pages.dev/assets/reel_3_sangeet.jpg", "Sangeet & Gramophone Night", ["#1B2D63","#D4A543","#8E1E36"]), attireHi: "मोर नीला एवं ज़री स्वर्ण" },
    { ...makeEvent("bio-vivah", "Sacred Vivah & Saat Phere", "पावन विवाह एवं सप्तपदी फेरे", "", "22 Nov 2027", "सोमवार, 22 नवंबर 2027", "6:45 PM", "Garbhagriha Sandstone Mandap", "लाल पाषाण विवाह मंडप", "Bridal Crimson & Ivory", "#8A2018", "https://dilli45.wedding-media-3ks.pages.dev/assets/reel_4_vivah.jpg", "Sacred Vivah & Saat Phere", ["#8A2018","#F8EED9","#D9A84C"]), attireHi: "सिंदूरी लाल एवं हाथीदाँत" },
    { ...makeEvent("bio-aashirwad", "Aashirwad & Twilight Terrace", "आशीर्वाद एवं संध्या विदाई", "", "22 Nov 2027", "सोमवार, 22 नवंबर 2027", "9:30 PM Onwards", "Shahjahanabad Dome Terrace", "शाहजहाँनाबाद गुंबद छत", "Royal Heritage Silks", "#292338", "https://dilli45.wedding-media-3ks.pages.dev/assets/reel_5_aashirwad.jpg", "Aashirwad & Twilight Terrace", ["#292338","#E2A748","#A53528"]), attireHi: "शाही पारंपरिक रेशम" },
  ];
  if (themeId === 'kavad-e-ishq') return [
    { ...makeEvent("kavad-1", "Haldi & Kanku Tilak Courtyard", "हल्दी एवं कंकू तिलक आँगन", "Join us for haldi and tilak. Please wear something you don’t mind getting turmeric on.", "Fri, 12 Feb 2027", "शुक्रवार, 12 फ़रवरी 2027", "11:00 AM Onwards", "Surya Chowk Courtyard, Udaipur", "सूर्य चौक आँगन, उदयपुर", "Turmeric Gold & Crimson", "#F4C636", "https://kavad44.wedding-media-3ks.pages.dev/assets/kavad_1_haldi.jpg", "Haldi & Kanku Tilak Courtyard", ['#F4C636', '#D9481E', '#FFF3D6']), subtitleHi: "हल्दी और तिलक में ज़रूर आएँ। ऐसे कपड़े पहनें जिन पर हल्दी लगने की चिंता न हो।", attireHi: "पीतांबरी हल्दी एवं सिंदूरी" },
    { ...makeEvent("kavad-2", "Mehendi & Floral Jhoola", "मेहंदी एवं पुष्प झूला उत्सव", "Come for mehendi and a turn on the flower swing. Allow time for your henna to dry.", "Sat, 13 Feb 2027", "शनिवार, 13 फ़रवरी 2027", "1:30 PM to 4:30 PM", "Bageecha Jal Mahal Lawn", "बगीचा जल महल प्रांगण", "Malachite Emerald & Rose", "#1E6B47", "https://kavad44.wedding-media-3ks.pages.dev/assets/kavad_2_mehendi.jpg", "Mehendi & Floral Jhoola", ['#1E6B47', '#F285AC', '#F5CF74']), subtitleHi: "आइए मेहंदी लगवाएँ और फूलों के झूले का आनंद लें। मेहंदी सूखने के लिए समय रखें।", attireHi: "पन्ना हरा एवं गुलाबी" },
    { ...makeEvent("kavad-3", "Sangeet & Ravanhatha Night", "संगीत एवं रावणहत्था महफ़िल", "Bring your dancing shoes and join both families on the dance floor.", "Sat, 13 Feb 2027", "शनिवार, 13 फ़रवरी 2027", "7:30 PM Onwards", "Chandra Darbar Hall, Udaipur", "चंद्र दरबार हॉल, उदयपुर", "Peacock Indigo & Zari Gold", "#182E66", "https://kavad44.wedding-media-3ks.pages.dev/assets/kavad_3_sangeet.jpg", "Sangeet & Ravanhatha Night", ['#182E66', '#E5B349', '#A81E49']), subtitleHi: "संगीत की शाम दोनों परिवारों के साथ नाचने के लिए तैयार होकर आएँ।", attireHi: "मयूर नीला एवं सुनहरी ज़री" },
    { ...makeEvent("kavad-4", "Sacred Vivah Mandap & Saat Phere", "पावन विवाह मंडप एवं सप्तपदी फेरे", "Please take your seat before the pheras so we can begin the ceremony together.", "Sun, 14 Feb 2027", "रविवार, 14 फ़रवरी 2027", "6:45 PM Muhurat", "Garbhagriha Sandstone Mandap", "गर्भगृह लाल पाषाण मंडप", "Bridal Crimson & Royal Ivory", "#8F1E18", "https://kavad44.wedding-media-3ks.pages.dev/assets/kavad_4_vivah.jpg", "Sacred Vivah Mandap & Saat Phere", ['#8F1E18', '#FAF1DE', '#E6B84C']), subtitleHi: "कृपया फेरों से पहले अपना स्थान ग्रहण करें ताकि विवाह समय पर शुरू हो सके।", attireHi: "राजसी लाल एवं स्वर्ण आइवरी" },
    { ...makeEvent("kavad-5", "Sunrise Aashirwad & Vidai", "प्रातःकालीन आशीर्वाद एवं विदाई", "Join us for morning blessings and a farewell to the newlyweds.", "Mon, 15 Feb 2027", "सोमवार, 15 फ़रवरी 2027", "8:30 AM Sunrise", "Aravalli Palace Terrace", "अरावली महल छत", "Ivory Silk & Pastels", "#FAF1DE", "https://kavad44.wedding-media-3ks.pages.dev/assets/kavad_5_aashirwad.jpg", "Sunrise Aashirwad & Vidai", ['#FAF1DE', '#DFB356', '#9D6F22']), subtitleHi: "सुबह नवदंपती को आशीर्वाद देने और विदाई में शामिल होने ज़रूर आएँ।", attireHi: "आइवरी सिल्क एवं हल्के रंग" },
  ];
  if (themeId === 'shahi-shaadi-express') return [
    makeEvent('express-swagat', 'Swagat Junction · Welcome & Tilak', 'स्वागत जंक्शन · तिलक उत्सव', 'Marigold garlands, brass aarti thali & warm Jaipur hospitality on arrival', '20 November 2027', '20 नवंबर 2027', '4:00 PM Onwards', 'Swagat Courtyard, Chandra Mahal Palace', 'स्वागत प्रांगण, चंद्र महल पैलेस', 'Pastel silks & festive Jaipur accents', '#8E1B2B', 'https://express43.wedding-media-3ks.pages.dev/assets/station_1_swagat.jpg', 'Jaipur pink sandstone railway station platform decorated with marigold garlands for royal wedding welcome', ['#8E1B2B', '#C89D48', '#FAF2E0']),
    makeEvent('express-haldi', 'Sarson & Haldi Halt', 'सरसों व हल्दी हॉल्ट', 'Golden mustard fields, brass marigold urlis, folk dhol & floral showers', '21 November 2027', '21 नवंबर 2027', '11:00 AM to 2:30 PM', 'Kesar Aangan, Chandra Mahal Palace', 'केसर आँगन, चंद्र महल पैलेस', 'Mustard yellow, ivory & handloom cottons', '#E89C28', 'https://express43.wedding-media-3ks.pages.dev/assets/station_2_haldi.jpg', 'Sunlit golden Rajasthan mustard fields leading into a marigold Haldi courtyard pavilion', ['#E89C28', '#F7D06B', '#FAF2E0']),
    makeEvent('express-sangeet', 'Sangeet Night Bazaar', 'संगीत नाइट बाज़ार', 'Glowing Jaipur night bazaar, royal folk dance & family performances', '21 November 2027', '21 नवंबर 2027', '7:30 PM Onwards', 'Sheesh Mahal Terrace, Jaipur', 'शीश महल टेरेस, जयपुर', 'Royal emerald, sapphire & antique zari', '#134131', 'https://express43.wedding-media-3ks.pages.dev/assets/station_3_sangeet.jpg', 'Twilight lantern-lit Rajasthan night bazaar and palace terrace for Sangeet celebration', ['#134131', '#183066', '#F4DB96']),
    makeEvent('express-vivah', 'Vivah Palace Terminal · Pheras', 'विवाह पैलेस टर्मिनल · पावन फेरे', 'Lakeside sandstone mandap, sacred Vedic pheras & celebratory sky-rockets', '22 November 2027', '22 नवंबर 2027', '7:00 PM Onwards', 'Lake Mandap, Chandra Mahal Palace', 'लेक मंडप, चंद्र महल पैलेस', 'Heirloom bridal silks & traditional royal attire', '#7E1725', 'https://express43.wedding-media-3ks.pages.dev/assets/station_4_vivah.jpg', 'Illuminated Rajasthan Lake Palace wedding mandap at night beneath starry skies', ['#7E1725', '#0D2D22', '#F4DB96']),
    makeEvent('express-blessings','Aashirwad Terminus','आशीर्वाद','A farewell with our families','22 November 2027','22 नवंबर 2027','10:00 PM','Chandra Mahal Palace','चंद्र महल पैलेस','Festive attire','#814328','https://express43.wedding-media-3ks.pages.dev/assets/station_5_aashirwad.jpg','Jaipur palace courtyard',['#814328','#DCB983']),
  ];
  if (themeId === 'utsav-pustika') return [
    makeEvent('swarna-haldi', 'Haldi Utsav', 'हल्दी उत्सव', 'Sunlit marigold courtyard, brass urli floral shower & folk dhol melodies', '20 November 2027', '20 नवंबर 2027', '11:00 AM', 'Kesar Aangan, Chandra Mahal Bagh', 'केसर आँगन, चंद्र महल बाग', 'Marigold yellow, ivory silk & saffron accents', '#E89C28', 'https://wedding-media-3ks.pages.dev/assets/images/mehendi_haldi_painting_1794564897730.jpg', 'Sunlit Jaipur marigold courtyard with brass urli and heritage swing for Haldi Utsav', ['#E89C28', '#F7D06B', '#C84B28']),
    makeEvent('swarna-sangeet', 'Sangeet Mehfil', 'संगीत महफ़िल', 'Sapphire-mosaic mirror court, folk kalbeliya & celebratory dance', '21 November 2027', '21 नवंबर 2027', '7:30 PM', 'Sheesh Mehfil, Chandra Mahal Bagh', 'शीश महफ़िल, चंद्र महल बाग', 'Royal sapphire, ruby velvet & antique zari', '#183066', 'https://wedding-media-3ks.pages.dev/assets/images/sangeet_palace_night_1794564898780.jpg', 'Sapphire-indigo Jaipur mirror court stage with ruby drapes for Sangeet Mehfil', ['#183066', '#9E1B44', '#ECC87D']),
    makeEvent('swarna-vivah', 'Shubh Vivah', 'पावन विवाह', 'Sacred pheras beneath the rose-sandstone Jaipur mandap & royal banquet', '22 November 2027', '22 नवंबर 2027', '7:00 PM', 'Vedi Chowk, Chandra Mahal Bagh', 'वेदी चौक, चंद्र महल बाग', 'Classic Rajasthani heritage & festive gold', '#8E1630', 'https://wedding-media-3ks.pages.dev/assets/images/mandap_pheras_courtyard_1794564899328.jpg', 'Rose-sandstone Jaipur wedding mandap with sacred havan fire and chhatri pavilions', ['#8E1630', '#ECC87D', '#FBF3E4']),
  ];
  if (themeId === 'devbhoomi-sangam') return [
    {
      id: 'devbhoomi-haldi',
      titleEn: 'Haldi',
      titleHi: 'हल्दी',
      dateEn: 'Saturday, 20 November 2027',
      dateHi: 'शनिवार, 20 नवंबर 2027',
      time: '10:30 AM',
      venueEn: 'Deodar Heritage Lodge',
      venueHi: 'देवदार हेरिटेज लॉज',
      subtitleEn: '', accentHex: '#852E37', attireEn: 'Soft yellows & ivory',
      attireHi: 'हल्का पीला एवं क्रीम',
      image: 'https://devbhoomi.wedding-media-3ks.pages.dev/assets/ceremony_haldi.jpg',
      imageAlt: 'Sunlit Himalayan stone terrace decorated for Haldi',
      swatchColors: ['#E8A82A', '#F3D17A', '#FAF3E0'],
    },
    {
      id: 'devbhoomi-sangeet',
      titleEn: 'Mehendi & Sangeet',
      titleHi: 'मेहंदी एवं संगीत',
      dateEn: 'Sunday, 21 November 2027',
      dateHi: 'रविवार, 21 नवंबर 2027',
      time: '5:30 PM',
      venueEn: 'Deodar Heritage Lodge',
      venueHi: 'देवदार हेरिटेज लॉज',
      subtitleEn: '', accentHex: '#852E37', attireEn: 'Greens, rose & festive silks',
      attireHi: 'हरा, गुलाबी एवं उत्सवी परिधान',
      image: 'https://devbhoomi.wedding-media-3ks.pages.dev/assets/ceremony_sangeet.jpg',
      imageAlt: 'Twilight Himalayan cedar terrace decorated for Mehendi and Sangeet',
      swatchColors: ['#5E7A65', '#C7858A', '#D6A456'],
    },
    {
      id: 'devbhoomi-wedding',
      titleEn: 'The Wedding Ceremony',
      titleHi: 'पावन विवाह',
      dateEn: 'Monday, 22 November 2027',
      dateHi: 'सोमवार, 22 नवंबर 2027',
      time: '9:30 AM',
      venueEn: 'Akhand Dhuni Courtyard',
      venueHi: 'अखंड धुनी प्रांगण',
      subtitleEn: '', accentHex: '#852E37', attireEn: 'Traditional Indian attire',
      attireHi: 'पारंपरिक भारतीय परिधान',
      image: 'https://devbhoomi.wedding-media-3ks.pages.dev/assets/ceremony_mandap.jpg',
      imageAlt: 'Open-air Himalayan temple courtyard mandap overlooking snow peaks',
      swatchColors: ['#8E2B37', '#C99645', '#F5E7CF'],
    },
  ];
  if (themeId === 'kaagaz-paper-walk') return [
    makeEvent('kaagaz-haldi', 'Haldi & Phoolon Ki Holi', 'हल्दी व फूलों की होली', 'The Sunlit Baradari · Marigold yellows & ivory', '19 November 2027', '19 नवंबर 2027', '11:00 AM', 'Surya Bagh Palace, Amer Road', 'सूर्य बाग़ पैलेस, आमेर रोड', 'Marigold yellows, ivory & handloom cottons', '#C67F14', 'https://wedding-media-3ks.pages.dev/cards/kaagaz-paper-walk/assets/zone_mehendi.jpg', 'Sunlit Jaipur courtyard for Haldi and Phoolon Ki Holi', ['#E8A317', '#F4D06F', '#FAF3E0']),
    makeEvent('kaagaz-sangeet', 'Sangeet & Sufi Baithak', 'संगीत व सूफ़ी बैठक', 'Sheesh Mahal Terrace · Peacock teal & indigo', '20 November 2027', '20 नवंबर 2027', '7:00 PM', 'Surya Bagh Palace, Amer Road', 'सूर्य बाग़ पैलेस, आमेर रोड', 'Peacock teal, antique gold & indigo velvet', '#1B4D5C', 'https://wedding-media-3ks.pages.dev/cards/kaagaz-paper-walk/assets/zone_sangeet.jpg', 'Lantern-lit Jaipur terrace for Sangeet and Sufi evening', ['#1B4D5C', '#1D2951', '#D4A544']),
    makeEvent('kaagaz-wedding', 'Baraat & Pheras', 'बारात एवं पावन फेरे', 'Chandra Chowk Pavilion · Followed by royal feast', '21 November 2027', '21 नवंबर 2027', '6:30 PM', 'Surya Bagh Palace, Amer Road', 'सूर्य बाग़ पैलेस, आमेर रोड', 'Heirloom silks, sindoor red & champagne zari', '#8C2427', 'https://wedding-media-3ks.pages.dev/cards/kaagaz-paper-walk/assets/zone_wedding.jpg', 'Carved royal wedding pavilion for evening pheras', ['#8C2427', '#C9963B', '#F5E7CE']),
  ];
  return null;
}

function defaultSwatchForIndex(idx: number, accentHex: string): string[] {
  const palettes = [
    ['#E8891C', '#F2B705', '#FAF0DE'],
    ['#1E563B', '#4B8B5E', '#D4A84B'],
    ['#1D2347', '#C2933F', '#B3261E'],
    ['#B3261E', '#D4A84B', '#EFDEBF'],
  ];
  return palettes[idx % palettes.length] || [accentHex, '#C88A2B', '#FAF6EE'];
}

function getDefaultNote(theme: InviteTheme): { en: string; hi: string } {
  if (theme.id === 'kaagaz-paper-walk') {
    return {
      en: 'With the blessings of our families, join us for a joyful Jaipur celebration filled with folk music, marigold traditions and sacred wedding vows.',
      hi: 'परिवार के आशीर्वाद और गेंदे की खुशबू के बीच, जयपुर में होने वाले हमारे मंगलमय विवाह उत्सव में सपरिवार पधारें।',
    };
  }
  if (theme.id === 'shubho-drishti') {
    return {
      en: 'With the blessings of our elders and the joy of our families, join us for the Bengali celebrations of Gaye Holud, Shubho Bibaho and Bou Bhaat.',
      hi: 'পরিবারের বয়োজ্যেষ্ঠদের আশীর্বাদ ও সবার ভালোবাসায় গায়ে হলুদ, শুভ বিবাহ ও বউভাতের আনন্দে আমাদের সঙ্গে যোগ দিন।',
    };
  }
  if (theme.id === 'neelam-meenakari') {
    return {
      en: 'Beneath a sapphire-blue meenakari mandap adorned with golden peacocks and marigolds, our families warmly invite you to celebrate our wedding.',
      hi: 'नीलम-नीले मीनाकारी मंडप, स्वर्ण मयूर और गेंदे की सजावट के बीच, हमारे विवाहोत्सव में सपरिवार पधारकर हमें अपना आशीर्वाद दें।',
    };
  }
  if (theme.id === 'paithani') {
    return {
      en: 'As Mangalashtak chants rise and white mogra & akshata shower across the wada courtyard, our families welcome your blessings on our Goraj Muhurat.',
      hi: 'मंगलाष्टक के मधुर स्वर और मोगरा-अक्षता की पावन वर्षा के बीच, पैठणी मंडप में वर-वधू को शुभाशीष देने हेतु सपरिवार पधारें।',
    };
  }
  if (theme.id === 'kohinoor') {
    return {
      en: 'Beneath crystal chandeliers and candlelit Mewar arches, our families warmly invite you to witness royal heritage vows and celebrations in Udaipur.',
      hi: 'दीपों की सुनहरी आभा और मेवाड़ के राजसी झरोखों तले, हमारे परिवार सस्नेह आपको इस पावन परिणय उत्सव में आमंत्रित करते हैं।',
    };
  }
  if (theme.id === 'vrindavan') {
    return {
      en: 'With Shri Krishnah Sharanam Mama and fragrant mogra garlands gracing the temple courtyard, come bless our union with love and devotional joy.',
      hi: 'श्री कृष्णः शरणं मम के पावन आशीर्वाद एवं मोगरे की सुगंध के मध्य, वृंदावन आँगन में नवदंपति को शुभाशीष देने सपरिवार पधारें।',
    };
  }
  if (theme.id === 'kesariya') {
    return {
      en: 'To the festive beat of Marwari dholak, vibrant bandhani drapes, and marigold showers over Jaipur terraces, celebrate three joyful days with us.',
      hi: 'केसरिया साफे, ढोलक की मंगल थाप और गेंदे की सुगंधित वर्षा के संग जयपुर के आँगन में आपका सपरिवार हार्दिक स्वागत है।',
    };
  }
  if (theme.id === 'pattu-zari') {
    return {
      en: 'Adorned with handwoven Kanjeevaram silk, fresh jasmine malli, and sacred Vedic chants beside temple lamps, we seek your warm blessings on our Muhurtham.',
      hi: 'कांजीवरम रेशम, ताज़े मोगरे के गजरे और मंदिर के पावन दीपों की साक्षी में, शुभ मुहूर्त पर आपका स्नेहिल आशीर्वाद प्रार्थनीय है।',
    };
  }
  if (theme.id === 'mehr') {
    return {
      en: 'With gratitude and grace under carved marble arches and fragrant mogra lanterns, our families request the honour of your presence and duas as we begin our journey together.',
      hi: 'संगमरमर के झरोखों और मोगरे की महक के बीच, हमारे परिवार आपकी गरिमामयी उपस्थिति और दुआओं की सस्नेह कामना करते हैं।',
    };
  }
  if (theme.id === 'kalgi') {
    return {
      en: 'In the serene golden light of the morning sarovar and sacred hymns of Anand Karaj, our families warmly invite you to bless our union.',
      hi: 'पावन सरोवर की सुनहरी आभा और आनंद कारज के शुभ शबद के मध्य, नव-दंपति को आशीर्वाद देने हेतु सपरिवार सादर पधारें।',
    };
  }
  if (theme.id === 'shahi-badami') {
    return {
      en: 'As the golden crown wax seal breaks upon crimson Kashmiri paisley velvet, our families warmly invite you into our candlelit Mewar darbar for three days of royal celebrations.',
      hi: 'स्वर्ण मुकुट की शाही मुहर खुलते ही, कश्मीरी बादामी मखमल और दीपों से सजे मेवाड़ दरबार में हमारे परिवार आपका सपरिवार हार्दिक स्वागत करते हैं।',
    };
  }
  if (theme.id === 'van-upvan') {
    return {
      en: 'Unseal the golden bunny emblem and step into our sunlit sage-green botanical garden for an unforgettable birthday feast filled with wildflowers, cake, and acoustic music.',
      hi: 'सुनहरी मुहर खोलकर हमारे हरे-भरे उपवन में पधारें—जहाँ फूलों, केक, मधुर संगीत और आत्मीय मित्रों के साथ जन्मदिन का आनंदमय उत्सव सजा है।',
    };
  }
  if (theme.id === 'sindoori-rajhans') {
    return {
      en: 'With the blessings of Lord Ganesha and the golden Rajhans seal, our families invite you to witness sacred Vedic vows beneath a lotus-draped maroon silk mandap.',
      hi: 'श्री गणेशजी के आशीर्वाद और स्वर्ण राजहंस मुहर की साक्षी में, कमल व सिंदूरी रेशम से सजे पावन मंडप में वर-वधू को आशीर्वाद देने सपरिवार पधारें।',
    };
  }
  if (theme.id === 'rajsi-baingani') {
    return {
      en: 'Beneath crystal chandeliers and imperial mulberry-gold arches, our families request the honour of your presence and blessings as we celebrate our royal union.',
      hi: 'राजसी बैंगनी और स्वर्ण नक्काशीदार महल के झूमरों तले, हमारे पावन परिणय उत्सव में आपकी गरिमामयी उपस्थिति और आशीर्वाद सादर प्रार्थनीय है।',
    };
  }
  if (theme.id === 'neel-chandani') {
    return {
      en: 'Under a canopy of midnight stars and silver lanterns reflecting across Lake Pichola, join us for an enchanting evening of Sangeet melodies, vows, and celebration.',
      hi: 'नील गगन के तारों और चाँदी की झिलमिल लालटेनों की छाँव में, झील किनारे सजे इस पावन परिणय एवं संगीत उत्सव में सपरिवार पधारें।',
    };
  }
  if (theme.celebrationType === 'birthday') {
    if (theme.birthdayFlavor === 'baby') {
      return {
        en: 'Twelve months of tiny giggles, first steps, and endless blessings—join our courtyard for Tilak-Aarti and Baby’s very first birthday cake!',
        hi: 'नन्हे कदमों, मीठी किलकारियों और परिवार के आशीर्वाद से भरे प्रथम जन्मोत्सव में सपरिवार सादर पधारें।',
      };
    }
    if (theme.birthdayFlavor === 'hindu') {
      return {
        en: 'With Ganesh Vandana, Tilak-Aarti, and elders’ blessings, our family warmly welcomes you to celebrate this auspicious Janmotsav.',
        hi: 'श्री गणेश वंदना, तिलक-आरती और बड़ों के आशीर्वाद सहित शुभ जन्मोत्सव में सपरिवार सादर पधारें।',
      };
    }
    return {
      en: 'Raise a glass under warm lights as we celebrate with music, birthday cake, and the people who make every chapter unforgettable.',
      hi: 'मधुर संगीत, केक और आत्मीय मित्रों संग जन्मदिन की इस अविस्मरणीय संध्या में पधारें।',
    };
  }
  return {
    en: 'With hearts full of gratitude and joy, our families welcome you for days of rituals, folk music, and sacred celebrations.',
    hi: 'सपरिवार स्नेह और कृतज्ञता के साथ, इस पावन मांगलिक उत्सव में आपका हार्दिक स्वागत है।',
  };
}

function getDefaultSongTitle(theme: InviteTheme): string {
  if (theme.id === 'kaagaz-paper-walk') return 'Jaipur Courtyard · The Heirloom Waltz';
  if (theme.id === 'shubho-drishti') return 'Saffron & Silk Bengali Wedding Melody';
  if (theme.id === 'neelam-meenakari') return 'Royal Shehnai & Santoor Chime';
  if (theme.id === 'paithani') return 'Sanai Choughada & Mangalashtak Chime';
  if (theme.id === 'kohinoor') return 'Royal Darbar Shehnai & Santoor Chime';
  if (theme.id === 'vrindavan') return 'Vrindavan Bansuri & Temple Bell Chime';
  if (theme.id === 'kesariya') return 'Kesariya Balam Folk Sarangi Chime';
  if (theme.id === 'pattu-zari') return 'Kanjeevaram Nadaswaram & Veena Chime';
  if (theme.id === 'mehr') return 'Charbagh Santoor & Rabab Serenade';
  if (theme.id === 'kalgi') return 'Golden Sarovar Dilruba & Sitar Chime';
  if (theme.id === 'shahi-badami') return 'Shahi Darbar Shehnai & Santoor Chime';
  if (theme.id === 'van-upvan') return 'Botanical Garden Harp & Birthday Chime';
  if (theme.id === 'sindoori-rajhans') return 'Rajhans Mandir Veena & Bell Chime';
  if (theme.id === 'rajsi-baingani') return 'Imperial Jodhpur Sarod & Shehnai Chime';
  if (theme.id === 'neel-chandani') return 'Moonlit Sangeet Sitar & Flute Chime';
  if (theme.id === 'temple') return 'Nadaswaram & Temple Bell Chime';
  if (theme.id === 'gulab') return 'Kashmiri Santoor & Sarangi';
  if (theme.id === 'mehndi-jhoola') return 'Jaipur Dholak & Folk Song Chime';
  if (theme.birthdayGender === 'girl') return 'Payal Ghungroo & Santoor Janmotsav Chime';
  if (theme.birthdayFlavor === 'hindu') return 'Bansuri & Temple Bell Aarti Chime';
  if (theme.birthdayFlavor === 'baby') return 'Santoor & Ghungroo Happy Birthday Lullaby';
  if (theme.celebrationType === 'birthday') return 'Happy Birthday Acoustic Vinyl Chime';
  return 'Mewar Shehnai & Santoor Chime';
}

export function getDefaultCustomization(
  theme: InviteTheme,
  globalGroom = COUPLE_DEFAULTS.groomEn,
  globalBride = COUPLE_DEFAULTS.brideEn
): CardCustomization {
  const isBirthday = theme.celebrationType === 'birthday';
  const isNeelamMeenakari = theme.id === 'neelam-meenakari';
  const isShubhoDrishti = theme.id === 'shubho-drishti';
  const isVrindavanWalkIn = theme.id === 'vrindavan-mandir-walk-in';
  const isTidesOfLove = theme.id === 'tides-of-love-goa';
  const isKaagazWalk = theme.id === 'kaagaz-paper-walk';
  const isGirlHindu = theme.birthdayFlavor === 'hindu' && theme.birthdayGender === 'girl';
  const isBaby = theme.birthdayFlavor === 'baby';
  const isHindu = theme.birthdayFlavor === 'hindu';

  const baseCeremonies = getBaseCeremoniesForTheme(theme);
  const note = getDefaultNote(theme);

  const primaryName = isGirlHindu
    ? globalBride || COUPLE_DEFAULTS.brideEn
    : globalGroom || COUPLE_DEFAULTS.groomEn;
  const partnerName = isBirthday ? '' : globalBride || COUPLE_DEFAULTS.brideEn;

  const milestoneLabel = isBaby
    ? '1st Birthday'
    : isHindu
      ? 'Shubh Janmotsav'
      : isBirthday
        ? '25th Birthday'
        : '';

  const dateLabel = isBirthday
    ? 'Sunday, 28 February 2027'
    : isKaagazWalk
      ? '19–21 November 2027'
    : isShubhoDrishti
      ? '24 January 2027'
    : isTidesOfLove
      ? '6 February 2027'
      : COUPLE_DEFAULTS.weddingDates.en;

  const enabledSections: Record<CardSectionKey, boolean> = {
    note: true,
    scratch: !isKaagazWalk,
    formal: !isBirthday,
    timeline: true,
    countdown: true,
    map: true,
    swatches: !isBaby && !isHindu && !isShubhoDrishti,
    elders: true,
    song: true,
    rsvp: true,
  };

  const primaryNameHi =
    primaryName === COUPLE_DEFAULTS.groomEn
      ? COUPLE_DEFAULTS.groomHi
      : primaryName === COUPLE_DEFAULTS.brideEn
        ? COUPLE_DEFAULTS.brideHi
        : primaryName;
  const partnerNameHi = isBirthday
    ? ''
    : partnerName === COUPLE_DEFAULTS.brideEn
      ? COUPLE_DEFAULTS.brideHi
      : partnerName === COUPLE_DEFAULTS.groomEn
        ? COUPLE_DEFAULTS.groomHi
        : partnerName;
  const milestoneLabelHi = isBaby
    ? 'प्रथम जन्मदिन'
    : isHindu
      ? 'शुभ जन्मोत्सव'
      : isBirthday
        ? '25वाँ जन्मदिन'
        : '';
  const dateLabelHi = isBirthday
    ? 'रविवार, 28 फ़रवरी 2027'
    : isKaagazWalk
      ? '19–21 नवंबर 2027'
    : isShubhoDrishti
      ? '২৪ জানুয়ারি ২০২৭'
    : isTidesOfLove
      ? '6 फ़रवरी 2027'
      : COUPLE_DEFAULTS.weddingDates.hi;

  return {
    themeId: theme.id,
    primaryName,
    primaryNameHi,
    partnerName,
    partnerNameHi,
    milestoneLabel,
    milestoneLabelHi,
    dateLabel,
    dateLabelHi,
    targetIsoDate: defaultCountdownTarget(theme),
    cityLabel: isNeelamMeenakari || isKaagazWalk ? 'Jaipur' : isVrindavanWalkIn ? 'Vrindavan' : isTidesOfLove ? 'Goa' : isShubhoDrishti ? 'Kolkata' : COUPLE_DEFAULTS.city.en,
    cityLabelHi: isNeelamMeenakari || isKaagazWalk ? 'जयपुर' : isVrindavanWalkIn ? 'वृंदावन' : isTidesOfLove ? 'गोवा' : isShubhoDrishti ? 'কলকাতা' : COUPLE_DEFAULTS.city.hi,
    venueName: isKaagazWalk
      ? 'Surya Bagh Palace, Amer Road'
      : isVrindavanWalkIn
      ? 'The Prem Riverside Haveli'
      : isShubhoDrishti
        ? 'Rajbari Bawali Courtyard'
      : isTidesOfLove
        ? 'Goa shoreline'
        : isNeelamMeenakari
      ? 'Royal Wedding Courtyard'
      : isBirthday
        ? 'Kamal Heritage Courtyard, Udaipur'
        : COUPLE_DEFAULTS.palaceName.en,
    venueNameHi: isKaagazWalk
      ? 'सूर्य बाग़ पैलेस, आमेर रोड'
      : isVrindavanWalkIn
      ? 'प्रेम रिवरसाइड हवेली'
      : isShubhoDrishti
        ? 'রাজবাড়ি বাওয়ালি প্রাঙ্গণ'
      : isTidesOfLove
        ? 'गोवा समुद्र तट'
        : isNeelamMeenakari
      ? 'शाही विवाह प्रांगण'
      : isBirthday
        ? 'कमल हेरिटेज प्रांगण, उदयपुर'
        : COUPLE_DEFAULTS.palaceName.hi,
    venueMapUrl: '',
    directionsNote: isNeelamMeenakari || isVrindavanWalkIn || isTidesOfLove || isShubhoDrishti || isKaagazWalk
      ? ''
      : isBirthday
        ? 'Valet parking available at Main Courtyard Gate. 30 mins from Udaipur Airport.'
        : 'Maharana Pratap Airport (UDR), 35 mins by dedicated palace shuttle.',
    directionsNoteHi: isNeelamMeenakari || isVrindavanWalkIn || isTidesOfLove || isShubhoDrishti || isKaagazWalk
      ? ''
      : isBirthday
        ? 'मुख्य प्रांगण द्वार पर वैलेट पार्किंग उपलब्ध। उदयपुर हवाई अड्डे से 30 मिनट।'
        : 'महाराणा प्रताप हवाई अड्डा (UDR), विशेष हवेली शटल द्वारा 35 मिनट।',
    personalNoteEn: note.en,
    personalNoteHi: note.hi,
    parentsBlessingEn: isBirthday
      ? 'With warm blessings from Dada-Dadi, Nana-Nani, Parents & Family Elders'
      : COUPLE_DEFAULTS.parentsLine.en,
    parentsBlessingHi: isBirthday
      ? 'दादा-दादी, नाना-नानी एवं समस्त परिवारजनों के स्नेहिल आशीर्वाद सहित'
      : COUPLE_DEFAULTS.parentsLine.hi,
    groomParentsEn: isBirthday
      ? isHindu || isBaby
        ? 'Vikramaditya & Gayatri Singhania'
        : ''
      : COUPLE_DEFAULTS.groomParents.en,
    groomParentsHi: isBirthday
      ? isHindu || isBaby
        ? 'श्री विक्रमादित्य एवं श्रीमती गायत्री सिंघानिया'
        : ''
      : COUPLE_DEFAULTS.groomParents.hi,
    brideParentsEn: isBirthday
      ? isHindu || isBaby
        ? 'Rajendra & Vasundhara Singhania'
        : ''
      : COUPLE_DEFAULTS.brideParents.en,
    brideParentsHi: isBirthday
      ? isHindu || isBaby
        ? 'श्री राजेंद्र एवं श्रीमती वसुंधरा सिंघानिया'
        : ''
      : COUPLE_DEFAULTS.brideParents.hi,
    littleOnesLineEn: isBirthday
      ? '“Mele Bhaiya/Didi ke Birthday mein jalool-jalool aana!”'
      : COUPLE_DEFAULTS.littleOnesLine.en,
    littleOnesLineHi: isBirthday
      ? '“मेले भैया/दीदी के बर्थडे में जलूल-जलूल आना!”'
      : COUPLE_DEFAULTS.littleOnesLine.hi,
    littleOnesNamesEn: COUPLE_DEFAULTS.littleOnesNames.en,
    littleOnesNamesHi: COUPLE_DEFAULTS.littleOnesNames.hi,
    couplePhotoUrl: '',
    songTitle: getDefaultSongTitle(theme),
    songAudioKey: undefined,
    songUrl: '',
    songFileName: '',
    songPresetId: 'default',
    customCoverImage: '',
    rsvpDeadline: isKaagazWalk ? '18 November 2027' : '01 Feb 2027',
    rsvpDeadlineHi: isKaagazWalk ? '18 नवंबर 2027' : '01 फ़रवरी 2027',
    rsvpWhatsapp: '',
    shagunUpi: '',
    shagunEnabled: false,
    familySide: 'groom-first',
    cardLangMode: 'both',
    editorInputLang: 'en',
    enabledSections,
    ...(theme.id === 'dilli-bioscope' ? {
      dateLabel:'20–22 November 2027',dateLabelHi:'20–22 नवंबर 2027',
      cityLabel:'Old Delhi',cityLabelHi:'पुरानी दिल्ली',
      venueName:'Surya Chowk Haveli',venueNameHi:'सूर्य चौक हवेली',
      directionsNote:'',directionsNoteHi:'',venueMapUrl:'',songTitle:'',
      rsvpDeadline:'10 November 2027',rsvpDeadlineHi:'10 नवंबर 2027',
      personalNoteEn:'Between the lanes of Old Delhi and the lights of the haveli, our favourite scene will be the one with all of you in it.',
      personalNoteHi:'पुरानी दिल्ली की गलियों और हवेली की रोशनी के बीच सबसे प्यारा दृश्य वही होगा जिसमें आप सब साथ हों।',
    } : {}),
    ...(theme.id === 'kavad-e-ishq' ? {
      dateLabel: '14 February 2027', dateLabelHi: '14 फ़रवरी 2027',
      cityLabel: 'Udaipur', cityLabelHi: 'उदयपुर',
      venueName: 'Jagmandir Kavad Haveli', venueNameHi: 'जगमंदिर कावड़ हवेली',
      directionsNote: '', directionsNoteHi: '', venueMapUrl: '',
      rsvpDeadline: '1 February 2027', rsvpDeadlineHi: '1 फ़रवरी 2027',
      songTitle: '',
      parentsBlessingEn: 'With the love and blessings of our elders and families',
      parentsBlessingHi: 'परिवार और बड़ों के स्नेह एवं आशीर्वाद सहित',
      personalNoteEn: 'As the painted doors open, we invite you to join our families and bless our first steps together.',
      personalNoteHi: 'कावड़ के पट खुलते ही हमारे विवाहोत्सव का निमंत्रण स्वीकार करें और हमें अपना आशीर्वाद दें।',
    } : {}),
    ... (theme.id === 'shahi-shaadi-express' ? {
      departureCode: 'DEL', destinationCode: 'JPR',
      dateLabel: '20 – 22 November 2027', dateLabelHi: '20 – 22 नवंबर 2027',
      cityLabel: 'Jaipur', cityLabelHi: 'जयपुर',
      venueName: 'Chandra Mahal Palace', venueNameHi: 'चंद्र महल पैलेस',
      directionsNote: '', directionsNoteHi: '', venueMapUrl: '',
      rsvpDeadline: '05 November 2027', rsvpDeadlineHi: '05 नवंबर 2027',
      songTitle: 'Shahi Shaadi Express',
      personalNoteEn: "Amidst Jaipur's rose-sandstone arches, marigold-lit courtyards, and starlit stepwells, we warmly invite you to bless the beginning of our forever.",
      personalNoteHi: 'जयपुर के गुलाबी झरोखों, गेंदे से सजे आँगन और चाँदनी बावड़ी की छटा में, हम आपको अपने पावन विवाहोत्सव में स्नेह एवं आशीर्वाद हेतु आमंत्रित करते हैं।',
    } : {}),
    ...(theme.id === 'utsav-pustika' ? {
      dateLabel: '20 – 22 November 2027', dateLabelHi: '20 – 22 नवंबर 2027',
      cityLabel: 'Jaipur', cityLabelHi: 'जयपुर',
      venueName: 'Chandra Mahal Bagh', venueNameHi: 'चंद्र महल बाग',
      directionsNote: '', directionsNoteHi: '', venueMapUrl: '',
      rsvpDeadline: '05 November 2027', rsvpDeadlineHi: '05 नवंबर 2027',
      songTitle: 'Swarna Parinay',
      personalNoteEn: "Amidst Jaipur's rose-sandstone arches, marigold-lit courtyards, and starlit stepwells, we warmly invite you to bless the beginning of our forever.",
      personalNoteHi: 'जयपुर के गुलाबी झरोखों, गेंदे से सजे आँगन और चाँदनी बावड़ी की छटा में, हम आपको अपने पावन विवाहोत्सव में स्नेह एवं आशीर्वाद हेतु आमंत्रित करते हैं।',
    } : {}),
    ...(theme.id === 'devbhoomi-sangam' ? {
      dateLabel: '22 November 2027', dateLabelHi: '22 नवंबर 2027',
      cityLabel: 'Garhwal, Uttarakhand', cityLabelHi: 'गढ़वाल, उत्तराखंड',
      venueName: 'Akhand Dhuni Courtyard', venueNameHi: 'अखंड धुनी प्रांगण',
      directionsNote: '', directionsNoteHi: '',
      personalNoteEn: 'Join us in the mountains of Garhwal as we take our vows with our families beside us.',
      personalNoteHi: 'गढ़वाल की वादियों में हमारे विवाह के साक्षी बनें और हमें अपना आशीर्वाद दें।',
      rsvpDeadline: '15 November 2027', rsvpDeadlineHi: '15 नवंबर 2027',
      songTitle: 'Himalayan Temple Bell & Raag Bhupali Flute',
    } : {}),
    events: getStandaloneThemeEvents(theme.id) || baseCeremonies.map((c, idx) => ({
      id: c.id,
      titleEn: c.title.en,
      titleHi: c.title.hi,
      subtitleEn: c.subtitle.en,
      dateEn: c.date.en,
      dateHi: c.date.hi,
      time: c.time,
      venueEn: isNeelamMeenakari ? 'Royal Wedding Courtyard, Jaipur' : c.venue.en,
      venueHi: isNeelamMeenakari ? 'शाही विवाह प्रांगण, जयपुर' : c.venue.hi,
      attireEn: c.attire.en,
      attireHi: c.attire.hi,
      accentHex: c.accentHex,
      image: c.image,
      imageAlt: c.imageAlt,
      swatchColors: defaultSwatchForIndex(idx, c.accentHex),
    })),
  };
}

export function mergeCustomization(
  theme: InviteTheme,
  stored: Partial<CardCustomization> | undefined,
  globalGroom: string,
  globalBride: string
): CardCustomization {
  const base = getDefaultCustomization(theme, globalGroom, globalBride);
  if (!stored) return base;
  return {
    ...base,
    ...stored,
    themeId: theme.id,
    enabledSections: {
      ...base.enabledSections,
      ...(stored.enabledSections || {}),
    },
    events: Array.isArray(stored.events) && stored.events.length > 0 ? stored.events : stored.events ?? base.events,
  };
}

export const STORAGE_KEY = 'saath_card_customizations_v1';
const COVER_RESET_MIGRATION_KEY = 'nimantran_cover_reset_v3';

function stripCustomCoverImages(
  map: Record<string, Partial<CardCustomization>>,
  resetEnabledSections = false
): Record<string, Partial<CardCustomization>> {
  const cleaned: Record<string, Partial<CardCustomization>> = {};
  for (const [key, value] of Object.entries(map)) {
    if (!value || typeof value !== 'object') continue;
    const {
      customCoverImage: _ignored,
      enabledSections: existingSections,
      ...rest
    } = value;
    cleaned[key] = resetEnabledSections ? rest : { ...rest, enabledSections: existingSections };
  }
  return cleaned;
}

export function loadStoredCustomizations(): Record<string, Partial<CardCustomization>> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const map = parsed as Record<string, Partial<CardCustomization>>;
    // Only upgrade drafts that still have the old demo schedule.
    for (const theme of STUDIO_THEMES) {
      const draft = map[theme.id];
      const anchor = countdownEventId(theme);
      const previous = theme.celebrationType === 'birthday' ? '2027-02-28T17:30' : '2027-02-12T16:30';
      if (!anchor || draft?.targetIsoDate !== previous) continue;
      const base = getDefaultCustomization(theme);
      const event = Array.isArray(draft.events) ? draft.events.find(e => e?.id === anchor) : undefined;
      if (draft.dateLabel && draft.dateLabel !== base.dateLabel) continue;
      if (draft.events && (!event || ceremonyTarget(event.dateEn || '', event.time || '') !== base.targetIsoDate)) continue;
      draft.targetIsoDate = base.targetIsoDate;
    }
    if (window.localStorage.getItem(COVER_RESET_MIGRATION_KEY) !== '1') {
      const cleaned = stripCustomCoverImages(map, true);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
      window.localStorage.setItem(COVER_RESET_MIGRATION_KEY, '1');
      return cleaned;
    }
    return stripCustomCoverImages(map, false);
  } catch {
    return {};
  }
}

export function saveStoredCustomizations(map: Record<string, Partial<CardCustomization>>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stripCustomCoverImages(map)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const SITE_ORIGIN = 'https://nimantrancards.in';
export const SITE_DOMAIN = 'nimantrancards.in';

export function getTemplateSlugKey(theme: InviteTheme): string {
  return theme.slug.replace(/^\/?invites\//, '').replace(/\/$/, '');
}

export function getTemplateCanonicalUrl(theme: InviteTheme, isSharePage = false): string {
  const cleanSlug = theme.slug.replace(/^\/+/, '');
  return `${SITE_ORIGIN}/${cleanSlug}${isSharePage ? '/share' : ''}`;
}

export function findThemeBySlugOrId(rawSlugOrId: string | null | undefined): InviteTheme | null {
  if (!rawSlugOrId) return null;
  const normalized = rawSlugOrId
    .trim()
    .toLowerCase()
    .replace(/^\/?invites\//, '')
    .replace(/\/(share)?$/, '');
  if (!normalized) return null;

  return (
    STUDIO_THEMES.find((t) => getTemplateSlugKey(t) === normalized) ||
    STUDIO_THEMES.find((t) => t.id === normalized) ||
    (normalized === 'genda' ? STUDIO_THEMES.find((t) => t.id === 'mehndi-jhoola') || null : null) ||
    (normalized === 'confetti-box' ? STUDIO_THEMES.find((t) => t.id === 'confetti-garden') || null : null)
  );
}

export interface ShareUrlOptions {
  side?: 'groom' | 'bride';
  guestFamily?: string;
  allowedEventIds?: string[];
  includeCustomData?: boolean;
  useProductionOrigin?: boolean;
  isSharePage?: boolean;
}

const MAX_SHARE_PAYLOAD_BYTES = 1_000_000;
const MAX_ENCODED_SHARE_PAYLOAD_CHARS = 1_400_000;

function encodeShareBytes(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeShareBytes(value: string): Uint8Array {
  if (!value || value.length > MAX_ENCODED_SHARE_PAYLOAD_CHARS || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('Invalid invite link payload.');
  }
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeShareJson(value: string, compressed: boolean): Record<string, any> {
  const encodedBytes = decodeShareBytes(value);
  const jsonBytes = compressed
    ? inflateSync(encodedBytes, { out: new Uint8Array(MAX_SHARE_PAYLOAD_BYTES + 1) })
    : encodedBytes;
  if (jsonBytes.length > MAX_SHARE_PAYLOAD_BYTES) {
    throw new Error('Invite link data is too large.');
  }
  return JSON.parse(new TextDecoder().decode(jsonBytes)) as Record<string, any>;
}

function shareableMediaValue(value: string | undefined): string {
  const trimmed = value?.trim() || '';
  if (!trimmed || /^(?:data|blob):/i.test(trimmed)) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return '';
  return trimmed;
}

export function getLocalMediaShareNotice(custom: CardCustomization): string | null {
  const hasLocalImage =
    /^(?:data|blob):/i.test(custom.couplePhotoUrl?.trim() || '') ||
    custom.events.some((event) => /^(?:data|blob):/i.test(event.image.trim()));
  const hasLocalAudio =
    Boolean(custom.songAudioKey) || /^(?:data|blob):/i.test(custom.songUrl?.trim() || '');
  return hasLocalImage || hasLocalAudio
    ? 'Photos and music uploaded from this device stay on this device and are omitted from the shared invite. Add a public media URL if guests need to see or hear them.'
    : null;
}

export function encodeShareUrl(
  theme: InviteTheme,
  custom: CardCustomization,
  options: ShareUrlOptions = {}
): string {
  const {
    side,
    guestFamily,
    allowedEventIds,
    includeCustomData = true,
    useProductionOrigin = true,
    isSharePage = false,
  } = options;

  try {
    const origin = useProductionOrigin ? SITE_ORIGIN : window.location.origin;
    // Standalone /cards/ pages need the invitation wrapper to decode shared settings.
    const slug = theme.slug.replace(/^\/?cards\//, 'invites/');
    const basePath = `/${slug.replace(/^\/+/, '')}${isSharePage ? '/share' : ''}`;
    const url = new URL(`${origin}${basePath}`);
    const shareParams = new URLSearchParams();

    if (includeCustomData) {
      const base = getDefaultCustomization(theme, COUPLE_DEFAULTS.groomEn, COUPLE_DEFAULTS.brideEn);
      const diff: Record<string, unknown> = {};

      const assignIfChanged = (key: string, curr: string | undefined, defVal: string | undefined) => {
        const cVal = curr ?? '';
        const dVal = defVal ?? '';
        if (cVal !== dVal) {
          diff[key] = cVal;
        }
      };

      const safeCouplePhoto = shareableMediaValue(custom.couplePhotoUrl);
      const localAudio =
        Boolean(custom.songAudioKey) || /^(?:data|blob):/i.test(custom.songUrl?.trim() || '');
      const safeSongUrl = localAudio
        ? base.songUrl
        : shareableMediaValue(custom.songUrl);

      assignIfChanged('p', custom.primaryName, base.primaryName);
      assignIfChanged('phn', custom.primaryNameHi, base.primaryNameHi);
      assignIfChanged('b', custom.partnerName, base.partnerName);
      assignIfChanged('bhn', custom.partnerNameHi, base.partnerNameHi);
      assignIfChanged('m', custom.milestoneLabel, base.milestoneLabel);
      assignIfChanged('mh', custom.milestoneLabelHi, base.milestoneLabelHi);
      assignIfChanged('d', custom.dateLabel, base.dateLabel);
      assignIfChanged('dh', custom.dateLabelHi, base.dateLabelHi);
      if (theme.id === 'shahi-shaadi-express') {
        assignIfChanged('railFrom', custom.departureCode || 'DEL', 'DEL');
        assignIfChanged('railTo', custom.destinationCode || 'JPR', 'JPR');
      }
      assignIfChanged('iso', custom.targetIsoDate, base.targetIsoDate);
      assignIfChanged('c', custom.cityLabel, base.cityLabel);
      assignIfChanged('ch', custom.cityLabelHi, base.cityLabelHi);
      assignIfChanged('v', custom.venueName, base.venueName);
      assignIfChanged('vh', custom.venueNameHi, base.venueNameHi);
      assignIfChanged('mu', custom.venueMapUrl, base.venueMapUrl);
      assignIfChanged('dn', custom.directionsNote, base.directionsNote);
      assignIfChanged('dnh', custom.directionsNoteHi, base.directionsNoteHi);
      assignIfChanged('ne', custom.personalNoteEn, base.personalNoteEn);
      assignIfChanged('nh', custom.personalNoteHi, base.personalNoteHi);
      assignIfChanged('pe', custom.parentsBlessingEn, base.parentsBlessingEn);
      assignIfChanged('ph', custom.parentsBlessingHi, base.parentsBlessingHi);
      assignIfChanged('gpe', custom.groomParentsEn, base.groomParentsEn);
      assignIfChanged('gph', custom.groomParentsHi, base.groomParentsHi);
      assignIfChanged('bpe', custom.brideParentsEn, base.brideParentsEn);
      assignIfChanged('bph', custom.brideParentsHi, base.brideParentsHi);
      if (theme.id === 'kavad-e-ishq' && custom.kavadPropNames && Object.keys(custom.kavadPropNames).length) {
        diff.kpn = custom.kavadPropNames;
      }
      assignIfChanged('ht', custom.weddingHashtag, base.weddingHashtag);
      assignIfChanged('k1e', custom.littleOnesLineEn, base.littleOnesLineEn);
      assignIfChanged('k1h', custom.littleOnesLineHi, base.littleOnesLineHi);
      assignIfChanged('k2e', custom.littleOnesNamesEn, base.littleOnesNamesEn);
      assignIfChanged('k2h', custom.littleOnesNamesHi, base.littleOnesNamesHi);
      assignIfChanged('cp', safeCouplePhoto, base.couplePhotoUrl);
      assignIfChanged('sg', localAudio ? base.songTitle : custom.songTitle, base.songTitle);
      assignIfChanged('sgu', safeSongUrl, base.songUrl);
      assignIfChanged('sgp', localAudio ? base.songPresetId : custom.songPresetId, base.songPresetId);
      assignIfChanged('rd', custom.rsvpDeadline, base.rsvpDeadline);
      assignIfChanged('rdh', custom.rsvpDeadlineHi, base.rsvpDeadlineHi);
      assignIfChanged('wa', custom.rsvpWhatsapp, base.rsvpWhatsapp);
      if (custom.shagunEnabled === true && custom.shagunUpi?.trim()) {
        diff.upi = custom.shagunUpi.trim();
        diff.shagunEnabled = true;
      }
      assignIfChanged('lm', custom.cardLangMode, base.cardLangMode);

      const secDiff: Partial<Record<CardSectionKey, boolean>> = {};
      (Object.keys(base.enabledSections) as CardSectionKey[]).forEach((k) => {
        const currEnabled = Boolean(custom.enabledSections?.[k] ?? base.enabledSections[k]);
        const baseEnabled = Boolean(base.enabledSections[k]);
        if (currEnabled !== baseEnabled) {
          secDiff[k] = currEnabled;
        }
      });
      if (Object.keys(secDiff).length > 0) {
        diff.sec = secDiff;
      }

      const baseEvById = new Map(base.events.map((ev) => [ev.id, ev]));
      const eventsChanged =
        custom.events.length !== base.events.length ||
        custom.events.some((ev, idx) => {
          const b = base.events[idx];
          if (!b) return true;
          const safeImg = shareableMediaValue(ev.image);
          return (
            ev.id !== b.id ||
            ev.titleEn !== b.titleEn ||
            ev.titleHi !== b.titleHi ||
            ev.subtitleEn !== b.subtitleEn ||
            ev.subtitleHi !== b.subtitleHi ||
            ev.dateEn !== b.dateEn ||
            ev.dateHi !== b.dateHi ||
            ev.time !== b.time ||
            ev.venueEn !== b.venueEn ||
            ev.venueHi !== b.venueHi ||
            ev.attireEn !== b.attireEn ||
            ev.attireHi !== b.attireHi ||
            ev.accentHex !== b.accentHex ||
            safeImg !== b.image ||
            JSON.stringify(ev.swatchColors) !== JSON.stringify(b.swatchColors)
          );
        });

      if (eventsChanged) {
        diff.ev = custom.events.map((ev) => {
          const b = baseEvById.get(ev.id);
          const patch: Record<string, unknown> = { id: ev.id };
          const safeImg = shareableMediaValue(ev.image);
          if (!b || ev.titleEn !== b.titleEn) patch.te = ev.titleEn;
          if (!b || ev.titleHi !== b.titleHi) patch.th = ev.titleHi;
          if (!b || ev.subtitleEn !== b.subtitleEn) patch.se = ev.subtitleEn;
          if (ev.subtitleHi !== b?.subtitleHi) patch.sh = ev.subtitleHi ?? '';
          if (!b || ev.dateEn !== b.dateEn) patch.de = ev.dateEn;
          if (!b || ev.dateHi !== b.dateHi) patch.dh = ev.dateHi;
          if (!b || ev.time !== b.time) patch.tm = ev.time;
          if (!b || ev.venueEn !== b.venueEn) patch.ve = ev.venueEn;
          if (!b || ev.venueHi !== b.venueHi) patch.vh = ev.venueHi;
          if (!b || ev.attireEn !== b.attireEn) patch.ae = ev.attireEn;
          if (!b || ev.attireHi !== b.attireHi) patch.ah = ev.attireHi;
          if (!b || ev.accentHex !== b.accentHex) patch.ac = ev.accentHex;
          if (safeImg && (!b || safeImg !== b.image)) patch.im = safeImg;
          if (!b || JSON.stringify(ev.swatchColors) !== JSON.stringify(b.swatchColors)) {
            patch.sw = ev.swatchColors;
          }
          return patch;
        });
      }

      if (Object.keys(diff).length > 0) {
        const json = JSON.stringify(diff);
        const bytes = new TextEncoder().encode(json);
        let compressed: Uint8Array | null = null;
        try {
          compressed = deflateSync(bytes);
        } catch {
          // Keep the uncompressed link usable if compression fails unexpectedly.
        }
        if (compressed && compressed.length < bytes.length) {
          shareParams.set('z', encodeShareBytes(compressed));
        } else {
          shareParams.set('d', encodeShareBytes(bytes));
        }
      }
    }

    if (side === 'bride') {
      shareParams.set('side', 'bride');
    } else if (side === 'groom') {
      shareParams.set('side', 'groom');
    }
    if (guestFamily?.trim()) {
      shareParams.set('guest', guestFamily.trim());
    }
    if (allowedEventIds && allowedEventIds.length > 0 && allowedEventIds.length < custom.events.length) {
      shareParams.set('events', allowedEventIds.join(','));
    }
    // Guest-facing share links land on the invitation only, without the site
    // header, footer, or Card Studio catalog.
    url.searchParams.set('view', 'card');
    // Fragments are available to the client app but are not sent with the
    // HTTP request, so personal invite details stay out of request URLs/logs.
    const shareFragment = shareParams.toString();
    if (shareFragment) url.hash = shareFragment;
    return url.toString();
  } catch {
    const fallbackUrl = getTemplateCanonicalUrl(theme, isSharePage);
    return `${fallbackUrl}${fallbackUrl.includes('?') ? '&' : '?'}view=card`;
  }
}

export interface DecodedLocationState {
  route: 'studio-home' | 'jharokha-page' | 'share-suite';
  theme: InviteTheme;
  custom: Partial<CardCustomization> | null;
  hasExplicitCustomPayload: boolean;
  cardOnlyView: boolean;
  side?: 'groom' | 'bride';
  guestFamily?: string;
  allowedEventIds?: string[];
  openPreviewModal: boolean;
}

export function resolveLocationState(): DecodedLocationState | null {
  try {
    const pathname = window.location.pathname || '/';
    const params = new URLSearchParams(window.location.search);
    const fragmentParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const shareParam = (key: string) => fragmentParams.get(key) ?? params.get(key);

    let route: 'studio-home' | 'jharokha-page' | 'share-suite' = 'studio-home';
    let pathTheme: InviteTheme | null = null;

    if (pathname.startsWith('/invites/')) {
      const isSharePath = pathname.endsWith('/share') || pathname.endsWith('/share/');
      const rawSeg = pathname
        .replace(/^\/invites\//, '')
        .replace(/\/(share)?\/?$/, '');
      pathTheme = findThemeBySlugOrId(rawSeg);
      if (pathTheme) {
        route = isSharePath ? 'share-suite' : 'jharokha-page';
      }
    }

    const cardParam = params.get('card');
    const queryTheme = cardParam ? findThemeBySlugOrId(cardParam) : null;
    const resolvedTheme = pathTheme || queryTheme;

    if (!resolvedTheme) {
      return null;
    }

    if (!pathTheme && queryTheme) {
      route = params.get('mode') === 'share' ? 'share-suite' : 'jharokha-page';
    }

    const compressed = shareParam('z');
    const encoded = shareParam('d') || shareParam('custom');
    const sideParam = shareParam('side');
    const side = sideParam === 'bride' ? 'bride' : sideParam === 'groom' ? 'groom' : undefined;
    const guestFamily = shareParam('guest')?.trim() || undefined;
    const eventsRaw = shareParam('events')?.trim();
    const allowedEventIds = eventsRaw
      ? eventsRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;

    let custom: Partial<CardCustomization> | null = null;
    if (compressed || encoded) {
      const data = decodeShareJson(compressed || encoded || '', Boolean(compressed));
      const base = getDefaultCustomization(resolvedTheme, COUPLE_DEFAULTS.groomEn, COUPLE_DEFAULTS.brideEn);
      const baseEvById = new Map(base.events.map((ev) => [ev.id, ev]));

      const decodedCustom: Partial<CardCustomization> = {
        themeId: resolvedTheme.id,
        familySide: side === 'bride' ? 'bride-first' : 'groom-first',
        updatedAt: Date.now(),
      };

      if (data.p !== undefined) decodedCustom.primaryName = data.p;
      if (data.phn !== undefined) decodedCustom.primaryNameHi = data.phn;
      if (data.b !== undefined) decodedCustom.partnerName = data.b;
      if (data.bhn !== undefined) decodedCustom.partnerNameHi = data.bhn;
      if (data.m !== undefined) decodedCustom.milestoneLabel = data.m;
      if (data.mh !== undefined) decodedCustom.milestoneLabelHi = data.mh;
      if (data.d !== undefined) decodedCustom.dateLabel = data.d;
      if (data.dh !== undefined) decodedCustom.dateLabelHi = data.dh;
      if (resolvedTheme.id === 'shahi-shaadi-express') {
        if (typeof data.railFrom === 'string') decodedCustom.departureCode = data.railFrom;
        if (typeof data.railTo === 'string') decodedCustom.destinationCode = data.railTo;
      }
      if (data.iso !== undefined) decodedCustom.targetIsoDate = data.iso;
      if (data.c !== undefined) decodedCustom.cityLabel = data.c;
      if (data.ch !== undefined) decodedCustom.cityLabelHi = data.ch;
      if (data.v !== undefined) decodedCustom.venueName = data.v;
      if (data.vh !== undefined) decodedCustom.venueNameHi = data.vh;
      if (data.mu !== undefined) decodedCustom.venueMapUrl = data.mu;
      if (data.dn !== undefined) decodedCustom.directionsNote = data.dn;
      if (data.dnh !== undefined) decodedCustom.directionsNoteHi = data.dnh;
      if (data.ne !== undefined) decodedCustom.personalNoteEn = data.ne;
      if (data.nh !== undefined) decodedCustom.personalNoteHi = data.nh;
      if (data.pe !== undefined) decodedCustom.parentsBlessingEn = data.pe;
      if (data.ph !== undefined) decodedCustom.parentsBlessingHi = data.ph;
      if (data.gpe !== undefined) decodedCustom.groomParentsEn = data.gpe;
      if (data.gph !== undefined) decodedCustom.groomParentsHi = data.gph;
      if (data.bpe !== undefined) decodedCustom.brideParentsEn = data.bpe;
      if (data.bph !== undefined) decodedCustom.brideParentsHi = data.bph;
      if (resolvedTheme.id === 'kavad-e-ishq' && data.kpn && typeof data.kpn === 'object') {
        decodedCustom.kavadPropNames = Object.fromEntries(Object.entries(data.kpn).filter(
          (entry): entry is [string, string] => /^\w+_(en|hi)$/.test(entry[0]) && typeof entry[1] === 'string'
        ));
      }
      if (data.ht !== undefined) decodedCustom.weddingHashtag = data.ht;
      if (data.k1e !== undefined) decodedCustom.littleOnesLineEn = data.k1e;
      if (data.k1h !== undefined) decodedCustom.littleOnesLineHi = data.k1h;
      if (data.k2e !== undefined) decodedCustom.littleOnesNamesEn = data.k2e;
      if (data.k2h !== undefined) decodedCustom.littleOnesNamesHi = data.k2h;
      if (data.cp !== undefined) decodedCustom.couplePhotoUrl = data.cp;
      if (data.sg !== undefined) decodedCustom.songTitle = data.sg;
      if (data.sgu !== undefined) decodedCustom.songUrl = data.sgu;
      if (data.sgp !== undefined) decodedCustom.songPresetId = data.sgp;
      if (data.rd !== undefined) decodedCustom.rsvpDeadline = data.rd;
      if (data.rdh !== undefined) decodedCustom.rsvpDeadlineHi = data.rdh;
      if (data.wa !== undefined) decodedCustom.rsvpWhatsapp = data.wa;
      if (typeof data.upi === 'string') decodedCustom.shagunUpi = data.upi;
      decodedCustom.shagunEnabled = data.shagunEnabled === true;
      if (data.lm === 'en' || data.lm === 'hi' || data.lm === 'both') {
        decodedCustom.cardLangMode = data.lm;
      }
      if (data.sec && typeof data.sec === 'object') {
        decodedCustom.enabledSections = {
          ...base.enabledSections,
          ...data.sec,
        };
      }
      if (Array.isArray(data.ev)) {
        decodedCustom.events = data.ev.map((rawEv: Record<string, unknown>, idx: number) => {
          const evId = typeof rawEv.id === 'string' ? rawEv.id : `ev-${idx + 1}`;
          const baseEv = baseEvById.get(evId) || base.events[idx];
          const fallbackImg = baseEv?.image || HERO_COURTYARD_IMAGE;
          const fallbackAccent = baseEv?.accentHex || resolvedTheme.accentHex;
          return {
            id: evId,
            titleEn: (rawEv.te ?? rawEv.titleEn ?? baseEv?.titleEn ?? 'Celebration') as string,
            titleHi: (rawEv.th ?? rawEv.titleHi ?? baseEv?.titleHi ?? 'उत्सव') as string,
            subtitleHi: (rawEv.sh ?? rawEv.subtitleHi ?? baseEv?.subtitleHi) as string | undefined,
            subtitleEn: (rawEv.se ?? rawEv.subtitleEn ?? baseEv?.subtitleEn ?? '') as string,
            dateEn: (rawEv.de ?? rawEv.dateEn ?? baseEv?.dateEn ?? base.dateLabel) as string,
            dateHi: (rawEv.dh ?? rawEv.dateHi ?? baseEv?.dateHi ?? base.dateLabel) as string,
            time: (rawEv.tm ?? rawEv.time ?? baseEv?.time ?? '06:00 PM') as string,
            venueEn: (rawEv.ve ?? rawEv.venueEn ?? baseEv?.venueEn ?? base.venueName) as string,
            venueHi: (rawEv.vh ?? rawEv.venueHi ?? baseEv?.venueHi ?? base.venueName) as string,
            attireEn: (rawEv.ae ?? rawEv.attireEn ?? baseEv?.attireEn ?? 'Festive Traditional') as string,
            attireHi: (rawEv.ah ?? rawEv.attireHi ?? baseEv?.attireHi ?? 'पारंपरिक परिधान') as string,
            accentHex: (rawEv.ac ?? rawEv.accentHex ?? fallbackAccent) as string,
            image: (rawEv.im || rawEv.image || fallbackImg) as string,
            imageAlt: (rawEv.ia ?? rawEv.imageAlt ?? baseEv?.imageAlt ?? 'Celebration artwork') as string,
            swatchColors: Array.isArray(rawEv.sw)
              ? (rawEv.sw as string[])
              : Array.isArray(rawEv.swatchColors)
                ? (rawEv.swatchColors as string[])
                : baseEv?.swatchColors || [fallbackAccent, '#C88A2B', '#FAF6EE'],
          };
        });
      }
      custom = decodedCustom;
    } else if (side) {
      custom = {
        themeId: resolvedTheme.id,
        familySide: side === 'bride' ? 'bride-first' : 'groom-first',
      };
    }

    return {
      route,
      theme: resolvedTheme,
      custom,
      hasExplicitCustomPayload: Boolean(compressed || encoded),
      cardOnlyView: params.get('view') === 'card',
      side,
      guestFamily,
      allowedEventIds,
      openPreviewModal: Boolean(compressed || encoded || guestFamily),
    };
  } catch {
    return null;
  }
}

export function decodeShareFromUrl(): {
  theme: InviteTheme;
  custom: Partial<CardCustomization>;
} | null {
  const res = resolveLocationState();
  if (!res || !res.custom) return null;
  return { theme: res.theme, custom: res.custom };
}

