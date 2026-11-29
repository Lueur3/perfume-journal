import { describe, expect, it } from 'vitest';
import { basicValues, personalValues, sourceValues } from './formValues';
import { changedFields } from '../../components/formValues';

describe('form payloads', () => {
  it('trims required text and clears empty concentration', () => {
    const data = new FormData();
    data.set('brand', '  House  '); data.set('name', '  Fragrance  '); data.set('concentration', '   ');
    expect(basicValues(data)).toEqual({ brand: 'House', name: 'Fragrance', concentration: null });
  });

  it('distinguishes unknown sillage from explicitly no sillage', () => {
    const data = new FormData();
    expect(sourceValues(data).sillage).toBeNull();
    data.set('sillage', 'none');
    expect(sourceValues(data).sillage).toBe('none');
  });

  it('keeps multiple seasons and clears an unselected group', () => {
    const data = new FormData();
    data.append('seasons', 'winter'); data.append('seasons', 'autumn');
    expect(sourceValues(data).seasons).toEqual(['winter', 'autumn']);
    data.delete('seasons');
    expect(sourceValues(data).seasons).toBeNull();
  });

  it('converts empty observations and hours to null', () => {
    const data = new FormData();
    data.set('comment', '   ');
    expect(personalValues(data)).toMatchObject({ comment: null, longevity_hours: null });
    data.set('longevity_hours', '0.125');
    expect(personalValues(data).longevity_hours).toBe(0.125);
  });

  it('only includes changed fields while retaining explicit clears', () => {
    expect(changedFields({ comment: 'Old', sillage: 'none', seasons: ['winter', 'autumn'] }, {
      comment: null, sillage: 'none', seasons: ['autumn', 'winter'],
    })).toEqual({ comment: null });
  });
});
