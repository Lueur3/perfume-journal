export function changedFields<T extends object>(initial: T, values: T): Partial<T> {
  const changes: Partial<T> = {};
  const comparable = (value: unknown) => JSON.stringify(Array.isArray(value) ? [...value].sort() : value);
  for (const key of Object.keys(values) as (keyof T)[]) {
    if (comparable(initial[key]) !== comparable(values[key])) changes[key] = values[key];
  }
  return changes;
}
