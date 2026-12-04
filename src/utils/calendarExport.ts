import { parseCeremonyDateLabel } from './ceremonyDates';

export interface CeremonyCalendarEntry {
  id: string;
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  attire: { en: string; hi: string };
  venue: { en: string; hi: string };
  date?: { en: string; hi: string };
  time?: string;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = '';
  let lineBytes = 0;
  for (const character of line) {
    const characterBytes = encoder.encode(character).length;
    if (lineBytes + characterBytes > 75) {
      folded += '\r\n ';
      lineBytes = 1;
    }
    folded += character;
    lineBytes += characterBytes;
  }
  return folded;
}

export function parseCeremonyIcsWindow(
  dateStr?: string,
  timeStr?: string
): { start: string; end: string } | null {
  if (!dateStr) return null;
  const parsedDay = parseCeremonyDateLabel(dateStr);
  if (!parsedDay) return null;

  let hours = 18;
  let mins = 0;
  if (timeStr) {
    const match = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(timeStr);
    if (match) {
      hours = Number(match[1]);
      mins = Number(match[2]);
      const meridiem = (match[3] || '').toUpperCase();
      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      if (hours > 23 || mins > 59) {
        hours = 18;
        mins = 0;
      }
    }
  }

  const startDate = new Date(
    parsedDay.getFullYear(),
    parsedDay.getMonth(),
    parsedDay.getDate(),
    hours,
    mins,
    0
  );
  const endDate = new Date(startDate.getTime() + 3 * 60 * 60 * 1000);
  const formatLocalCompact = (date: Date) => {
    const pad = (part: number) => String(part).padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
  };
  return { start: formatLocalCompact(startDate), end: formatLocalCompact(endDate) };
}

export function buildCeremonyIcs(
  ceremony: CeremonyCalendarEntry,
  groom: string,
  bride: string,
  cityFallback = ''
): string | null {
  const slot = parseCeremonyIcsWindow(ceremony.date?.en, ceremony.time);
  if (!slot) return null;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NIMANTRAN//Sacred Invite//EN',
    'BEGIN:VEVENT',
    `UID:${ceremony.id}-nimantran@invite`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${slot.start}`,
    `DTEND:${slot.end}`,
    `SUMMARY:${escapeIcsText(`${groom}${bride ? ` & ${bride}` : ''} — ${ceremony.title.en}`)}`,
    `DESCRIPTION:${escapeIcsText(`${ceremony.subtitle.en}. Attire: ${ceremony.attire.en}`)}`,
    `LOCATION:${escapeIcsText(ceremony.venue.en?.trim() || cityFallback.trim())}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}
