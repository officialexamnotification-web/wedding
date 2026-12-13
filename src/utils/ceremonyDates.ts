import type { Language } from '../data/weddingData';
import type { CardCustomization } from '../data/cardCustomization';

const WEEKDAY_PREFIX =
  /^(?:(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|रविवार|सोमवार|मंगलवार|बुधवार|गुरुवार|शुक्रवार|शनिवार)),?\s*/iu;

const MONTH_INDEX = new Map<string, number>();
for (const locale of ['en-GB', 'hi-IN-u-nu-latn']) {
  for (let month = 0; month < 12; month += 1) {
    const date = new Date(2020, month, 1, 12);
    for (const width of ['long', 'short'] as const) {
      const label = new Intl.DateTimeFormat(locale, { month: width }).format(date);
      MONTH_INDEX.set(label.trim().replace(/\.$/, '').toLocaleLowerCase(), month);
    }
  }
}

function monthIndex(name: string): number | null {
  return MONTH_INDEX.get(name.trim().replace(/\.$/, '').toLocaleLowerCase()) ?? null;
}

function makeLocalDate(year: number, month: number, day: number): Date | null {
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
  return date;
}

function cleanDateLabel(value: string): string {
  return value
    .trim()
    .replace(WEEKDAY_PREFIX, '')
    .replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');
}

function parseSingleCeremonyDate(value: string): Date | null {
  const cleaned = cleanDateLabel(value);
  const dayMonth = /^(\d{1,2})\s+([\p{L}\p{M}.]+)\s+(\d{4})$/u.exec(cleaned);
  if (dayMonth) {
    const month = monthIndex(dayMonth[2]);
    return month === null ? null : makeLocalDate(Number(dayMonth[3]), month, Number(dayMonth[1]));
  }

  const monthDay = /^([\p{L}.]+)\s+(\d{1,2}),?\s+(\d{4})$/u.exec(cleaned);
  if (monthDay) {
    const month = monthIndex(monthDay[1]);
    return month === null ? null : makeLocalDate(Number(monthDay[3]), month, Number(monthDay[2]));
  }
  return null;
}

interface ParsedDateRange {
  start: Date;
  end: Date;
  separator: string;
}

function parseCeremonyDateRange(value: string): ParsedDateRange | null {
  const cleaned = cleanDateLabel(value);
  const sameMonth = /^(\d{1,2})(\s*[–—-]\s*)(\d{1,2})\s+(.+)$/u.exec(cleaned);
  if (sameMonth) {
    const start = parseSingleCeremonyDate(`${sameMonth[1]} ${sameMonth[4]}`);
    if (!start) return null;
    const end = makeLocalDate(start.getFullYear(), start.getMonth(), Number(sameMonth[3]));
    if (!end || end < start) return null;
    return { start, end, separator: sameMonth[2] };
  }

  const crossMonth =
    /^(\d{1,2})\s+([\p{L}.]+)(?:\s+(\d{4}))?(\s*[–—-]\s*)(\d{1,2})\s+([\p{L}.]+)\s+(\d{4})$/u.exec(
      cleaned
    );
  if (!crossMonth) return null;

  const startMonth = monthIndex(crossMonth[2]);
  const endMonth = monthIndex(crossMonth[6]);
  if (startMonth === null || endMonth === null) return null;
  const endYear = Number(crossMonth[7]);
  const start = makeLocalDate(Number(crossMonth[3] || endYear), startMonth, Number(crossMonth[1]));
  const end = makeLocalDate(endYear, endMonth, Number(crossMonth[5]));
  if (!start || !end || end < start) return null;
  return { start, end, separator: crossMonth[4] };
}

export function parseCeremonyDateLabel(value: string): Date | null {
  const cleaned = cleanDateLabel(value);
  if (!cleaned) return null;
  return parseCeremonyDateRange(cleaned)?.start || parseSingleCeremonyDate(cleaned);
}

export function ceremonyTarget(dateLabel: string, time: string): string | null {
  const date = parseCeremonyDateLabel(dateLabel);
  const match = /^(\d{1,2}):(\d{2})\s*(am|pm)?$/i.exec(time.trim());
  if (!date || !match) return null;
  let hour = Number(match[1]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = hour % 12 + (match[3].toLowerCase() === 'pm' ? 12 : 0);
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const iso = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hour)}:${match[2]}`;
  return isValidTargetDateTime(iso) ? iso : null;
}

export function formatCeremonyDateLabel(
  date: Date,
  language: Language,
  includeWeekday = true
): string {
  const safeDate = makeLocalDate(date.getFullYear(), date.getMonth(), date.getDate()) || date;
  const options: Intl.DateTimeFormatOptions = {
    day: includeWeekday ? 'numeric' : '2-digit',
    month: includeWeekday || language === 'hi' ? 'long' : 'short',
    year: 'numeric',
    ...(includeWeekday ? { weekday: 'long' as const } : {}),
  };
  const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB';
  return new Intl.DateTimeFormat(locale, options).format(safeDate);
}

export function getCalendarDayDelta(fromDateTime: string, toDateTime: string): number | null {
  const parseDay = (value: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (!match) return null;
    const [, year, month, day] = match;
    const parsedDay = new Date(0);
    parsedDay.setUTCHours(0, 0, 0, 0);
    parsedDay.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
    if (
      parsedDay.getUTCFullYear() !== Number(year) ||
      parsedDay.getUTCMonth() !== Number(month) - 1 ||
      parsedDay.getUTCDate() !== Number(day)
    ) return null;
    return parsedDay.getTime();
  };

  const fromDay = parseDay(fromDateTime);
  const toDay = parseDay(toDateTime);
  if (fromDay === null || toDay === null) return null;
  return Math.round((toDay - fromDay) / 86_400_000);
}

export function isValidTargetDateTime(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(
    value
  );
  if (!match) return false;
  const year = Number(match[1]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6] || '0');
  return (
    year >= 1900 &&
    year <= 2200 &&
    hour <= 23 &&
    minute <= 59 &&
    second <= 59 &&
    getCalendarDayDelta(value, value) !== null
  );
}

export function shiftCeremonyDateLabel(
  value: string,
  dayDelta: number,
  language: Language
): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const range = parseCeremonyDateRange(trimmed);
  if (range) {
    const start = new Date(range.start);
    const end = new Date(range.end);
    start.setDate(start.getDate() + dayDelta);
    end.setDate(end.getDate() + dayDelta);
    const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB';
    const monthYear = (date: Date) =>
      new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
    const monthOnly = (date: Date) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
    const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
    if (sameMonth) return `${start.getDate()}${range.separator}${end.getDate()} ${monthYear(start)}`;

    const startText =
      start.getFullYear() === end.getFullYear()
        ? `${start.getDate()} ${monthOnly(start)}`
        : `${start.getDate()} ${monthYear(start)}`;
    return `${startText}${range.separator}${end.getDate()} ${monthYear(end)}`;
  }

  const parsed = parseCeremonyDateLabel(trimmed);
  if (!parsed) return null;
  parsed.setDate(parsed.getDate() + dayDelta);
  return formatCeremonyDateLabel(parsed, language, WEEKDAY_PREFIX.test(trimmed));
}

export function shiftCeremonyDateRange(
  startDate: Date,
  originalLabel: string,
  language: Language
): string | null {
  const parsedOriginal = parseCeremonyDateLabel(originalLabel);
  if (!parsedOriginal) return null;
  const delta = Math.round(
    (Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()) -
      Date.UTC(parsedOriginal.getFullYear(), parsedOriginal.getMonth(), parsedOriginal.getDate())) /
      86_400_000
  );
  return shiftCeremonyDateLabel(originalLabel, delta, language);
}

export function shiftCustomizationDates(
  customization: CardCustomization,
  nextTargetIso: string
): { next: CardCustomization; dayDelta: number | null; shiftedEventCount: number; skippedDateFields: number } {
  const dayDelta = getCalendarDayDelta(customization.targetIsoDate, nextTargetIso);
  if (dayDelta === null) {
    return { next: { ...customization, targetIsoDate: nextTargetIso }, dayDelta, shiftedEventCount: 0, skippedDateFields: 1 };
  }
  if (dayDelta === 0) {
    return { next: { ...customization, targetIsoDate: nextTargetIso }, dayDelta, shiftedEventCount: 0, skippedDateFields: 0 };
  }

  let skippedDateFields = 0;
  let shiftedEventCount = 0;
  const nextEvents = customization.events.map((event) => {
    const eventDate = parseCeremonyDateLabel(event.dateEn);
    if (!eventDate) {
      skippedDateFields += 1;
      return event;
    }
    eventDate.setDate(eventDate.getDate() + dayDelta);
    shiftedEventCount += 1;
    return {
      ...event,
      dateEn: formatCeremonyDateLabel(eventDate, 'en', true),
      dateHi: formatCeremonyDateLabel(eventDate, 'hi', true),
    };
  });

  const nextTargetDate = new Date(`${nextTargetIso.slice(0, 10)}T12:00:00`);
  const dateLabel = shiftCeremonyDateLabel(customization.dateLabel, dayDelta, 'en');
  const dateLabelHi = shiftCeremonyDateLabel(customization.dateLabel, dayDelta, 'hi') ||
    shiftCeremonyDateLabel(customization.dateLabelHi || '', dayDelta, 'hi');
  const rsvpDeadline = shiftCeremonyDateLabel(customization.rsvpDeadline, dayDelta, 'en');
  const rsvpDeadlineHi = rsvpDeadline
    ? formatCeremonyDateLabel(parseCeremonyDateLabel(rsvpDeadline) || nextTargetDate, 'hi', false)
    : shiftCeremonyDateLabel(customization.rsvpDeadlineHi || '', dayDelta, 'hi');

  if (customization.dateLabel.trim() && !dateLabel) skippedDateFields += 1;
  if (customization.rsvpDeadline.trim() && !rsvpDeadline) skippedDateFields += 1;

  return {
    next: {
      ...customization,
      targetIsoDate: nextTargetIso,
      dateLabel: dateLabel || customization.dateLabel,
      dateLabelHi: dateLabelHi || customization.dateLabelHi,
      rsvpDeadline: rsvpDeadline || customization.rsvpDeadline,
      rsvpDeadlineHi: rsvpDeadlineHi || customization.rsvpDeadlineHi,
      events: nextEvents,
      updatedAt: Date.now(),
    },
    dayDelta,
    shiftedEventCount,
    skippedDateFields,
  };
}
