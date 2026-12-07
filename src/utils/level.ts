import { LEVELS_MAX } from '../constants';

export function clampLevel(value: unknown): number {
  if (!Number.isInteger(value)) {
    return 0;
  }

  return Math.min(Math.max(value as number, 0), LEVELS_MAX);
}
