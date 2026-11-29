export const sillageLabels = {
  none: 'No sillage', close_to_skin: 'Close to the skin',
  arms_length: 'At arm’s length', fills_room: 'Fills a room',
};
export const longevityLabels = {
  very_short: 'Very short', short: 'Short', moderate: 'Moderate',
  long: 'Long-lasting', very_long: 'Very long-lasting',
};
export const seasonLabels = { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' };
export const timeLabels = { day: 'Day', evening: 'Evening' };

export function acquisitionDate(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value}T12:00:00Z`));
}

export function wearingDate(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
  }).format(new Date(value));
}

export function sourceUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
