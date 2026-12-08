export function formatNumber(value: number | null): string {
  return value === null ? '--' : String(value).padStart(2, '0');
}
