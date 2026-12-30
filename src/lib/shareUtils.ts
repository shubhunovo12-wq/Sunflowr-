import type { SunflowrEvent } from '../types/sunflowr';

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function buildEventShareText(event: SunflowrEvent): string {
  const url = `${window.location.origin}${window.location.pathname}#/events/${event.slug}`;
  return `${event.title} (${event.format} · ${event.dateLabel}) on SUNFLOWR — ${url}`;
}

function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function tryParseEventDate(dateLabel: string): Date | null {
  if (!dateLabel || /announced|tbd|confirm/i.test(dateLabel)) return null;
  const parsed = Date.parse(dateLabel);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed);
}

function toIcsTimestamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildGoogleCalendarUrl(event: SunflowrEvent): string {
  const start = tryParseEventDate(event.dateLabel) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toIcsTimestamp(start)}/${toIcsTimestamp(end)}`,
    details: `${event.shortDescription}\n\n${event.participationInfo || ''}\n(Confirm final timing with SUNFLOWR)`,
    location: event.venue || event.format,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadEventIcs(event: SunflowrEvent): void {
  const start = tryParseEventDate(event.dateLabel) || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SUNFLOWR//Community Events//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@sunflowr.platform`,
    `DTSTAMP:${toIcsTimestamp(new Date())}`,
    `DTSTART:${toIcsTimestamp(start)}`,
    `DTEND:${toIcsTimestamp(end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(`${event.shortDescription} — ${event.participationInfo || ''}`)}`,
    `LOCATION:${escapeIcsText(event.venue || event.format)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.slug || 'sunflowr-event'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
