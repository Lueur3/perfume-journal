import { ApiError } from '../../api/client';

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

export function localDateTime(value: string | Date) {
  const date = new Date(value);
  return {
    date: `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`,
  };
}

function normalizedTime(value: string) {
  const [hours, minutes, seconds = '00'] = value.split(':');
  const [whole, fraction = ''] = seconds.split('.');
  return `${hours}:${minutes}:${whole}.${fraction.padEnd(3, '0')}`;
}

export function wearingInstant(date: string, time: string, original?: string): string {
  const normalized = normalizedTime(time);
  if (original) {
    const parts = localDateTime(original);
    if (parts.date === date && parts.time === normalized) return original;
  }
  const instant = new Date(`${date}T${time}`);
  if (!Number.isFinite(instant.getTime()) || localDateTime(instant).date !== date
    || localDateTime(instant).time !== normalized) {
    throw new ApiError(422, 'Check the wearing date and time.', {
      worn_at: 'Choose a valid date and a time that exists in your local timezone.',
    });
  }
  return instant.toISOString();
}

export interface DateRange { from: string; to: string }

export function periodBounds(range: DateRange): { from: number; before: number } {
  if (range.from && range.to && range.from > range.to) {
    throw new ApiError(422, 'The start date must be on or before the end date.');
  }
  const from = range.from ? new Date(`${range.from}T00:00:00`).getTime() : -Infinity;
  let before = Infinity;
  if (range.to) {
    const nextDay = new Date(`${range.to}T00:00:00`);
    if (!Number.isFinite(nextDay.getTime()) || localDateTime(nextDay).date !== range.to) {
      throw new ApiError(422, 'Choose a valid end date.');
    }
    nextDay.setDate(nextDay.getDate() + 1);
    before = nextDay.getTime();
  }
  if (range.from && (!Number.isFinite(from) || localDateTime(new Date(from)).date !== range.from)) {
    throw new ApiError(422, 'Choose a valid start date.');
  }
  return { from, before };
}
