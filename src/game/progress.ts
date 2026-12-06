import { KEY } from '../constants';
import { LEVELS } from './levels';

export interface Progress {
  unlockedLevel: number;
  currentLevel: number;
  bestMoves: Record<string, number>;
}

const STORED_VERSION = 1;
const MAX_LEVEL = LEVELS.length - 1;

function createDefaultProgress(): Progress {
  return {
    unlockedLevel: 0,
    currentLevel: 0,
    bestMoves: {},
  };
}

function clampLevel(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    return 0;
  }
  return Math.min(Math.max(value, 0), max);
}

function parseBestMoves(value: unknown): Record<string, number> {
  const bestMoves: Record<string, number> = {};

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return bestMoves;
  }

  const records = value as Record<string, unknown>;

  for (const level of LEVELS) {
    const moves = records[level.id];
    if (typeof moves === 'number' && Number.isInteger(moves) && moves >= 0) {
      bestMoves[level.id] = moves;
    }
  }

  return bestMoves;
}

export function loadProgress(): Progress {
  if (typeof window === 'undefined') {
    return createDefaultProgress();
  }

  try {
    const raw = window.localStorage.getItem(KEY.STORAGE.PROGRESS);
    if (!raw) {
      return createDefaultProgress();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultProgress();
    }

    const saved = parsed as Record<string, unknown>;
    if (saved.version !== STORED_VERSION) {
      return createDefaultProgress();
    }

    const unlockedLevel = clampLevel(saved.unlockedLevel, MAX_LEVEL);
    const currentLevel = Math.min(
      clampLevel(saved.currentLevel, MAX_LEVEL),
      unlockedLevel,
    );

    return {
      unlockedLevel,
      currentLevel,
      bestMoves: parseBestMoves(saved.bestMoves),
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: Progress): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      KEY.STORAGE.PROGRESS,
      JSON.stringify({ version: STORED_VERSION, ...progress }),
    );
  } catch {
    // Storage can be unavailable or full. Progress is still kept in memory.
  }
}
