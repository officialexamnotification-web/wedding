import type { Language } from '../data/weddingData';
import type { CardCustomization } from '../data/cardCustomization';

const ENGLISH_WEEKDAY_PREFIX =
  /^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s*/i;

export function parseCeremonyDateLabel(value: string): Date | null {
  const cleaned = value
    .trim()
    .replace(ENGLISH_WEEKDAY_PREFIX, '')
    .replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');
  if (!cleaned) return null;

  const range = /^(\d{1,2})\s*[–—-]\s*\d{1,2}\s+(.+)$/.exec(cleaned);
  const dayMonth = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(range ? `${range[1]} ${range[2]}` : cleaned);
  const monthDay = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(cleaned);
  const expectedDay = dayMonth ? Number(dayMonth[1]) : monthDay ? Number(monthDay[2]) : null;
  const parsed = new Date(range ? `${range[1]} ${range[2]}` : cleaned);
  if (Number.isNaN(parsed.getTime())) return null;
  if (expectedDay !== null && parsed.getDate() !== expectedDay) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 12);
}

export function formatCeremonyDateLabel(
  date: Date,
  language: Language,
  includeWeekday = true
): string {
  const safeDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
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
    const parsedDay = Date.UTC(Number(year), Number(month) - 1, Number(day));
    const check = new Date(parsedDay);
    if (
      check.getUTCFullYear() !== Number(year) ||
      check.getUTCMonth() !== Number(month) - 1 ||
      check.getUTCDate() !== Number(day)
    ) return null;
    return parsedDay;
  };

  const fromDay = parseDay(fromDateTime);
  const toDay = parseDay(toDateTime);
  if (fromDay === null || toDay === null) return null;
  return Math.round((toDay - fromDay) / 86_400_000);
}

export function shiftCeremonyDateLabel(
  value: string,
  dayDelta: number,
  language: Language
): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Preserve the common invitation range format, for example “12 – 14 February 2027”.
  const range = /^(\s*)(\d{1,2})(\s*[–—-]\s*)(\d{1,2})(\s+)(.+?)\s*$/.exec(trimmed);
  if (range) {
    const [, leading, firstDay, separator, lastDay, spacing, monthYear] = range;
    const start = parseCeremonyDateLabel(`${firstDay} ${monthYear}`);
    const endDay = Number(lastDay);
    const firstDayNumber = Number(firstDay);
    if (start && endDay >= firstDayNumber && endDay <= 31) {
      start.setDate(start.getDate() + dayDelta);
      const end = new Date(start.getFullYear(), start.getMonth(), endDay - firstDayNumber + start.getDate(), 12);
      const locale = language === 'hi' ? 'hi-IN-u-nu-latn' : 'en-GB';
      const shiftedMonthYear = new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
      }).format(start);
      return `${leading}${start.getDate()}${separator}${end.getDate()}${spacing}${shiftedMonthYear}`;
    }
  }

  const parsed = parseCeremonyDateLabel(trimmed);
  if (!parsed) return null;
  parsed.setDate(parsed.getDate() + dayDelta);
  return formatCeremonyDateLabel(parsed, language, ENGLISH_WEEKDAY_PREFIX.test(trimmed));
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
  const dateLabelHi = shiftCeremonyDateRange(nextTargetDate, customization.dateLabel, 'hi') ||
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
