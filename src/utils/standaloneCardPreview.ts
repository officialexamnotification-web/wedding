import { ceremonyTarget } from './ceremonyDates';
import { InviteTheme } from '../data/studioData';
import { CardCustomization } from '../data/cardCustomization';
import { COUPLE_DEFAULTS, Language } from '../data/weddingData';
import { loadCustomAudioUrl } from './mediaUpload';

const audioSyncVersions = new WeakMap<HTMLIFrameElement, number>();

export function syncStandaloneCardCustomization(
  frame: HTMLIFrameElement | null,
  customization: CardCustomization | undefined,
  guestName?: string,
  allowedEventIds?: string[],
) {
  if (!frame?.contentWindow || !customization) return;
  const audioVersion = (audioSyncVersions.get(frame) || 0) + 1;
  audioSyncVersions.set(frame, audioVersion);
  const {
    primaryName,
    primaryNameHi,
    partnerName,
    partnerNameHi,
    dateLabel,
    dateLabelHi,
    targetIsoDate,
    cityLabel,
    cityLabelHi,
    venueName,
    venueNameHi,
    venueMapUrl,
    directionsNote,
    personalNoteEn,
    personalNoteHi,
    parentsBlessingEn,
    parentsBlessingHi,
    groomParentsEn,
    groomParentsHi,
    brideParentsEn,
    brideParentsHi,
    weddingHashtag,
    couplePhotoUrl,
    littleOnesLineEn,
    littleOnesLineHi,
    littleOnesNamesEn,
    littleOnesNamesHi,
    songTitle,
    songAudioKey,
    songUrl,
    rsvpDeadline,
    rsvpDeadlineHi,
    rsvpWhatsapp,
    events,
    enabledSections,
    cardLangMode,
  } = customization;
  const cardEvents = customization.themeId === 'dilli-bioscope'
    ? events.map(event => ({...event, calendarStart: ceremonyTarget(event.dateEn,event.time.split(/\s+(?:to|onwards)\b/i)[0])}))
    : events;
  frame.contentWindow.postMessage({
    type: 'nimantran:apply-customization',
    customization: {
      familySide: customization.familySide, directionsNoteHi: customization.directionsNoteHi, primaryName, primaryNameHi, partnerName, partnerNameHi,
      kavadPropNames: customization.kavadPropNames,
      departureCode: customization.departureCode, destinationCode: customization.destinationCode,
      dateLabel, dateLabelHi, targetIsoDate, cityLabel, cityLabelHi,
      venueName, venueNameHi, venueMapUrl, directionsNote,
      personalNoteEn, personalNoteHi, parentsBlessingEn, parentsBlessingHi,
      parentsBlessingIsDefault: parentsBlessingEn === COUPLE_DEFAULTS.parentsLine.en || parentsBlessingHi === COUPLE_DEFAULTS.parentsLine.hi,
      groomParentsEn, groomParentsHi, brideParentsEn, brideParentsHi,
      weddingHashtag, couplePhotoUrl,
      littleOnesLineEn, littleOnesLineHi, littleOnesNamesEn, littleOnesNamesHi,
      familySignOffEn: `The families of ${partnerName || 'the bride'} & ${primaryName || 'the groom'}`,
      familySignOffHi: `${partnerNameHi || 'কনে'} ও ${primaryNameHi || 'বর'}-এর পরিবার`,
      songTitle, songUrl, songAudioKey, hasCustomAudioKey: Boolean(songAudioKey), songPresetId: customization.songPresetId,
      rsvpDeadline, rsvpDeadlineHi, rsvpWhatsapp,
      guestName,
      events: ['dilli-bioscope','kavad-e-ishq','shahi-shaadi-express'].includes(customization.themeId) && allowedEventIds?.length
        ? cardEvents.filter(event => allowedEventIds.includes(event.id)) : cardEvents,
      enabledSections, cardLangMode,
      shagunUpi: customization.shagunEnabled === true ? customization.shagunUpi?.trim() || '' : '',
    },
  }, window.location.origin);

  if (songAudioKey) {
    void loadCustomAudioUrl(songAudioKey).then((songAudioUrl) => {
      if (!songAudioUrl || audioSyncVersions.get(frame) !== audioVersion || !frame.contentWindow) return;
      frame.contentWindow.postMessage({
        type: 'nimantran:set-custom-audio',
        songAudioUrl,
      }, window.location.origin);
    });
  }
}

export function syncStandaloneCardLanguage(frame: HTMLIFrameElement | null, language: Language) {
  if (!frame?.contentWindow) return;
  frame.contentWindow.postMessage({ type: 'nimantran:set-language', language }, window.location.origin);
}

export function getStandaloneCardEmbedSrc(theme: InviteTheme) {
  if (!theme.standalonePagePath || typeof window === 'undefined') return null;
  const url = new URL(theme.standalonePagePath, window.location.origin);
  url.searchParams.set('embed', '1');
  if (['dilli-bioscope','kavad-e-ishq','utsav-pustika','shahi-shaadi-express'].includes(theme.id)) url.searchParams.set('editor','1');
  return url.toString();
}

export function getStandaloneCardPreviewSrc(
  theme: InviteTheme,
  groomName: string,
  brideName: string,
  dateLabel?: string,
  cityLabel?: string,
  language: Language = 'en',
  studio = true,
) {
  if (!theme.standalonePagePath || typeof window === 'undefined') return null;

  const url = new URL(theme.standalonePagePath, window.location.origin);
  url.searchParams.set('embed', '1');

  if (studio && ['devbhoomi-sangam','dilli-bioscope','kavad-e-ishq','utsav-pustika','shahi-shaadi-express'].includes(theme.id)) url.searchParams.set('studio', '1');
  const details = new URLSearchParams();
  if (groomName.trim()) details.set('g', groomName.trim());
  if (brideName.trim()) details.set('b', brideName.trim());

  const normalizedDefaultDate = COUPLE_DEFAULTS.weddingDates.en.trim().toLocaleLowerCase();
  const normalizedDefaultCity = COUPLE_DEFAULTS.city.en.trim().toLocaleLowerCase();
  if (dateLabel?.trim() && dateLabel.trim().toLocaleLowerCase() !== normalizedDefaultDate) {
    details.set('d', dateLabel.trim());
  }
  if (cityLabel?.trim() && cityLabel.trim().toLocaleLowerCase() !== normalizedDefaultCity) {
    details.set(theme.id === 'tides-of-love-goa' ? 'dest' : 'c', cityLabel.trim());
  }
  if (
    (theme.id === 'vrindavan-mandir-walk-in' || theme.id === 'tides-of-love-goa' || theme.id === 'shubho-drishti' || theme.id === 'kaagaz-paper-walk' || ['devbhoomi-sangam','dilli-bioscope','kavad-e-ishq','utsav-pustika','shahi-shaadi-express'].includes(theme.id)) &&
    language === 'hi'
  ) {
    details.set('lang', 'hi');
  }

  url.hash = details.toString();
  return url.toString();
}
