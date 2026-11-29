import type { WearingInput } from '../../api/types';
import { wearingInstant } from './dates';

export function wearingValues(data: FormData, original?: string): WearingInput {
  const rating = String(data.get('rating') ?? '');
  return {
    worn_at: wearingInstant(String(data.get('date') ?? ''), String(data.get('time') ?? ''), original),
    rating: rating ? Number(rating) : null,
    comment: String(data.get('comment') ?? '').trim() || null,
  };
}
