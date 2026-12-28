import type { Settings } from '@/lib/dayreel';

export interface WallNow {
  y: number;
  m: number;
  d: number;
  mins: number;
  secs: number;
}

// Wall-clock parts (year, minute-of-day) in the selected display zone.
export function wallNow(tz: string, base: Date = new Date()): WallNow {
  if (tz === 'auto') {
    return {
      y: base.getFullYear(),
      m: base.getMonth() + 1,
      d: base.getDate(),
      mins: base.getHours() * 60 + base.getMinutes(),
      secs: base.getSeconds(),
    };
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(base);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
  const h = get('hour') % 24;
  return { y: get('year'), m: get('month'), d: get('day'), mins: h * 60 + get('minute'), secs: get('second') };
}

export function fmtClock(base: Date, settings: Settings): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !settings.clock24,
    ...(settings.timezone !== 'auto' ? { timeZone: settings.timezone } : {}),
  }).format(base);
}

export function fmtDate(base: Date, settings: Settings): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    ...(settings.timezone !== 'auto' ? { timeZone: settings.timezone } : {}),
  }).format(base);
}

export function fmtEventTime(hhmm: string, clock24: boolean): string {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(Date.UTC(2000, 0, 1, h, m));
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
    hour12: !clock24,
  }).format(d);
}

// Countdown to an event at wall-time hh:mm today in the display zone.
// Returns null when the event is long past, 'now' when it is ringing.
export function countdownText(hhmm: string, wall: WallNow): string | null {
  const [h, m] = hhmm.split(':').map(Number);
  const evMins = h * 60 + m;
  const diffMins = evMins - wall.mins;
  if (diffMins < -60 || diffMins > 20 * 60) return null;
  if (diffMins < 0) return 'now';
  const totalSecs = diffMins * 60 - wall.secs;
  if (totalSecs <= 0) return 'now';
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function fmtTemp(c: number, unit: 'C' | 'F'): number {
  return Math.round(unit === 'C' ? c : c * (9 / 5) + 32);
}

export function fmtWind(kmh: number, distUnit: 'km' | 'mi'): string {
  return distUnit === 'mi' ? `${Math.round(kmh * 0.621)} mph` : `${Math.round(kmh)} km/h`;
}

// Swap the $ symbol and convert sample "X mi" distances per user settings.
export function localizeMeta(text: string, settings: Settings): string {
  let out = text;
  if (settings.currency !== '$') out = out.replace(/\$/g, settings.currency);
  if (settings.distUnit === 'km') {
    out = out.replace(/(\d+(?:\.\d+)?)\s?mi\b/g, (_all, n: string) => `${(parseFloat(n) * 1.609).toFixed(1)} km`);
  }
  return out;
}

export function downloadEventIcs(params: { title: string; time: string; location: string; wall: WallNow }) {
  const { title, time, location, wall } = params;
  const [h, m] = time.split(':').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = `${wall.y}${pad(wall.m)}${pad(wall.d)}`;
  const start = `${day}T${pad(h)}${pad(m)}00`;
  const end = `${day}T${pad((h + 1) % 24)}${pad(m)}00`;
  const clean = (s: string) => s.replace(/[\r\n,;]/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DayReel//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@dayreel`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${clean(title)}`,
    `LOCATION:${clean(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event'}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
