function trim(value: unknown) {
  return typeof value === 'string' ? value.trim() : value;
}

export function trimText({ value }: { value: unknown }) {
  return trim(value);
}

export function trimEmail({ value }: { value: unknown }) {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}

export function trimTextArray({ value }: { value: unknown }) {
  return Array.isArray(value) ? value.map(trim) : value;
}
