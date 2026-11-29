export type Sillage = 'none' | 'close_to_skin' | 'arms_length' | 'fills_room';
export type Longevity = 'very_short' | 'short' | 'moderate' | 'long' | 'very_long';
export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type TimeOfDay = 'day' | 'evening';

export interface Perfume {
  id: number;
  brand: string;
  name: string;
  concentration: string | null;
}

export type PerfumeInput = Omit<Perfume, 'id'>;

export interface PerfumeSource {
  sillage: Sillage | null;
  longevity: Longevity | null;
  seasons: Season[] | null;
  times_of_day: TimeOfDay[] | null;
  url: string | null;
}

export interface PerfumePersonal extends Omit<PerfumeSource, 'url'> {
  longevity_hours: number | null;
  comment: string | null;
}

export interface Wearing {
  id: number;
  collection_item_id: number;
  worn_at: string;
  rating: number | null;
  comment: string | null;
}

export interface CollectionItemDetails {
  id: number;
  perfume_id: number;
  kind: 'sample' | 'bottle';
  status: 'active' | 'archived';
  initial_volume_ml: number | null;
  acquired_on: string | null;
  wearings: Wearing[];
}

export interface PerfumeDetails extends Perfume {
  source: PerfumeSource;
  personal: PerfumePersonal;
  collection_items: CollectionItemDetails[];
  average_rating: number | null;
}
