const searchParams = new URLSearchParams(window.location.search);

export function parseLevelFromUrl(): number | undefined {
  const rawLevel = searchParams.get('level');
  if (rawLevel === null || rawLevel === '') {
    return;
  }

  const level = Number.parseInt(rawLevel, 10);
  if (!Number.isInteger(level)) {
    return;
  }

  return level - 1;
}
