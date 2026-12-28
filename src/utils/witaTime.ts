export interface WitaClockSnapshot {
  greeting: string;
  dateFormatted: string;
  dateCompact: string;
  timeFormatted: string;
  hour: number;
}

export function getWitaSnapshot(date: Date = new Date()): WitaClockSnapshot {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '08';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const secondStr = parts.find((p) => p.type === 'second')?.value ?? '00';
  const hour = Number.parseInt(hourStr, 10);

  let greeting = 'Selamat Malam';
  if (hour >= 4 && hour < 11) {
    greeting = 'Selamat Pagi';
  } else if (hour >= 11 && hour < 15) {
    greeting = 'Selamat Siang';
  } else if (hour >= 15 && hour < 18) {
    greeting = 'Selamat Sore';
  }

  const dateFormatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const dateCompact = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  return {
    greeting,
    dateFormatted,
    dateCompact,
    timeFormatted: `${hourStr}.${minuteStr}.${secondStr} WITA`,
    hour,
  };
}

export function formatWitaTimestamp(isoString: string | null): string {
  if (!isoString) return 'Belum disinkronkan';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return 'Belum disinkronkan';
  const datePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
  const timePart = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed);
  return `${datePart}, ${timePart.replace(':', '.')} WITA`;
}
