import type { AudioTimelineClip, CardTemplate, ImageElement, QrElement, TextElement } from '../types/editor';

const WIDTH = 500;
const HEIGHT = 700;
const ASSET_PATH = '/card-studio-assets/Sage%20Green%20Birthday%20Invitation/';
const PAPER = '#FFF8E8';
const SAGE = '#526332';
const GOLD = '#9B6D20';
const birthdayAudio: AudioTimelineClip[] = [{
  id: 'sage-green-birthday-music',
  trackId: 'toast-in-the-garden',
  pageIndex: null,
  timelineStartSec: 0,
  settings: {
    startSec: 0,
    durationSec: null,
    volume: 0.28,
    fadeInSec: 0.7,
    fadeOutSec: 1,
    loop: false,
  },
}];

function artwork(id: string, file: string, description: string): ImageElement {
  return {
    id,
    type: 'image',
    src: ASSET_PATH + file,
    alt: description,
    altText: description,
    mask: 'none',
    x: 0,
    y: 0,
    width: WIDTH,
    height: HEIGHT,
    rotation: 0,
    opacity: 1,
    zIndex: 1,
    objectFit: 'contain',
    locked: true,
    ratioLocked: true,
  };
}

function textLayer(
  id: string,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  color: string,
  options: Partial<TextElement> = {},
): TextElement {
  return {
    id,
    type: 'text',
    text,
    fontFamily: "'Cormorant Garamond', serif",
    fontSize,
    color,
    fontWeight: '500',
    fontStyle: 'normal',
    textAlign: 'center',
    verticalAlign: 'middle',
    letterSpacing: 0.2,
    lineHeight: 1.16,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    zIndex: 4,
    animation: 'fade',
    animationSpeed: 0.82,
    animationTiming: 'enter',
    ...options,
  };
}

const birthdayPhoto: ImageElement = {
  id: 'sage-green-birthday-photo',
  type: 'image',
  src: 'https://wedding-media-3ks.pages.dev/card-studio-assets/images/baby_birthday_1791965343318.jpg',
  alt: 'Sample first-birthday baby photo; replace with your own photo',
  altText: 'Sample first-birthday baby photo; replace with your own photo',
  mask: 'circle',
  borderWidth: 4,
  borderColor: GOLD,
  x: 193,
  y: 245,
  width: 114,
  height: 114,
  rotation: 0,
  opacity: 1,
  zIndex: 3,
  objectFit: 'cover',
  locked: false,
  ratioLocked: true,
};

const birthdayLocationQr: QrElement = {
  id: 'sage-green-birthday-location-qr',
  type: 'qr',
  qrType: 'maps',
  targetValue: 'https://maps.google.com/?q=The+Royal+Garden+Jaipur',
  label: 'Scan for directions to The Royal Garden, Jaipur',
  color: SAGE,
  backgroundColor: '#FFFFFF',
  borderColor: GOLD,
  dataUrl: '',
  x: 204,
  y: 300,
  width: 92,
  height: 92,
  rotation: 0,
  opacity: 1,
  zIndex: 4,
};

const sageGreenBirthday: CardTemplate = {
  id: 'sage-green-birthday-invitation',
  title: 'Sage Green Birthday Invitation',
  category: 'birthday',
  aspectRatio: 'portrait-classic',
  tags: ['Birthday', 'Sage Green', 'Video Invitation', '3-Page Sequence', 'Editable Text', 'Photo Frame', 'Google Maps QR'],
  thumbnailGradient: 'from-emerald-100 via-amber-100 to-lime-800',
  audioClips: birthdayAudio,
  pages: [
    {
      id: 'sage-birthday-invitation',
      title: '01 · Birthday Invitation',
      backgroundType: 'color',
      backgroundValue: PAPER,
      duration: 6,
      transition: 'sparkle',
      elements: [
        artwork('sage-birthday-invitation-artwork', 'Sage%20Green%20Birthday%20Invitation%20Template-1.png', 'Sage green birthday invitation artwork'),
        textLayer('sage-birthday-invitation-intro', "YOU'RE INVITED TO CELEBRATE", 55, 164, 390, 22, 13, SAGE, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 1.15,
        }),
        textLayer('sage-birthday-invitation-title', 'Our Little One Turns One', 45, 190, 410, 40, 29, GOLD, {
          fontFamily: "'Cormorant Garamond', serif", fontWeight: '600',
        }),
        birthdayPhoto,
        textLayer('sage-birthday-invitation-date', 'SUNDAY · 21 FEBRUARY 2027', 55, 370, 390, 22, 14, GOLD, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 0.6,
        }),
        textLayer('sage-birthday-invitation-time', '4:00–7:00 PM', 55, 397, 390, 20, 14, SAGE, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 0.8,
        }),
        textLayer('sage-birthday-invitation-venue', 'The Royal Garden · Jaipur', 60, 423, 380, 26, 17, SAGE),
        textLayer('sage-birthday-invitation-close', 'Cake, laughter & little moments await', 60, 451, 380, 22, 15, GOLD, {
          fontStyle: 'italic',
        }),
      ],
    },
    {
      id: 'sage-birthday-party-details',
      title: '02 · Party Details',
      backgroundType: 'color',
      backgroundValue: PAPER,
      duration: 6,
      transition: 'page-turn',
      elements: [
        artwork('sage-birthday-details-artwork', 'Sage%20Green%20Birthday%20Invitation%20Template-2.png', 'Sage green birthday party details artwork'),
        textLayer('sage-birthday-details-intro', 'A DAY FULL OF JOY', 80, 198, 340, 18, 12, SAGE, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 1,
        }),
        textLayer('sage-birthday-details-name', 'Our Little One Turns One', 65, 219, 370, 38, 29, SAGE, {
          fontFamily: "'Cormorant Garamond', serif", fontWeight: '600',
        }),
        textLayer('sage-birthday-details-message', 'Join us for cake, games, and happy memories.', 74, 260, 352, 32, 16, SAGE),
        textLayer('sage-birthday-details-date', 'SUNDAY · 21 FEBRUARY 2027', 60, 307, 380, 19, 13, GOLD, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 0.4,
        }),
        textLayer('sage-birthday-details-time', '4:00–7:00 PM', 60, 331, 380, 18, 13, SAGE, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '600', letterSpacing: 0.5,
        }),
        textLayer('sage-birthday-details-venue', 'The Royal Garden · Jaipur', 65, 355, 370, 22, 16, SAGE),
        textLayer('sage-birthday-details-rsvp', 'Kindly RSVP by 10 February 2027', 65, 383, 370, 18, 12, GOLD, {
          fontStyle: 'italic',
        }),
      ],
    },
    {
      id: 'sage-birthday-thank-you',
      title: '03 · Thank You',
      backgroundType: 'color',
      backgroundValue: PAPER,
      duration: 6,
      transition: 'fade',
      elements: [
        artwork('sage-birthday-thank-you-artwork', 'Sage%20Green%20Birthday%20Invitation%20Template-3.png', 'Sage green birthday thank-you artwork'),
        textLayer('sage-birthday-thank-you-message', 'Thank you for celebrating\nwith us!', 90, 192, 320, 55, 20, SAGE, {
          fontStyle: 'italic', fontWeight: '600',
        }),
        birthdayLocationQr,
        textLayer('sage-birthday-location-qr-label', 'SCAN FOR DIRECTIONS', 100, 401, 300, 15, 9, SAGE, {
          fontFamily: "'Montserrat', sans-serif", fontWeight: '700', letterSpacing: 0.8,
        }),
      ],
    },
  ],
};

export const BIRTHDAY_TEMPLATES: CardTemplate[] = [sageGreenBirthday];

