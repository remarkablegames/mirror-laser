import { BOARD } from '../constants';
import type {
  Cell,
  Direction,
  LevelConfig,
  LevelPiece,
  MirrorOrientation,
} from './types';

/**
 * All levels are authored as ASCII grids (BOARD.ROWS rows x BOARD.COLS columns)
 * instead of coordinate lists, so each level reads like a playable map.
 *
 * | Glyph | Description |
 * | --- | --- |
 * | . | empty |
 * | # | wall |
 * | T | target |
 * | > | emitter facing right |
 * | v | emitter facing down |
 * | < | emitter facing left |
 * | ^ | emitter facing up |
 * | / | rotatable mirror |
 * | ) | rotatable mirror, orientation `\` |
 * | S | rotatable splitter, orientation `/` |
 * | s | rotatable splitter, orientation `\` |
 * | F | fixed mirror, orientation `/` |
 * | f | fixed mirror, orientation `\` |
 */

type Grid = string[];

interface Level {
  id: string;
  name: string;
  hint: string;
  grid: Grid;
}

const LEVEL: Level[] = [
  // 1
  {
    id: 'first-light',
    name: 'First Light',
    hint: 'Click the mirror to rotate it. Guide the beam into the core.',
    grid: [
      '............',
      '............',
      '...#...T....',
      '....#.......',
      '............',
      '..........#.',
      '.>.....)....',
      '............',
    ],
  },

  // 2
  {
    id: 'ricochet',
    name: 'Ricochet',
    hint: 'Bend the beam through both mirrors.',
    grid: [
      '............',
      '.>../.......',
      '............',
      '......#.#...',
      '..#.........',
      '..../....T..',
      '............',
      '............',
    ],
  },

  // 3
  {
    id: 'anchored',
    name: 'Anchored',
    hint: 'Gold mirrors are fixed. Rotate the cyan one to reach the core.',
    grid: [
      '............',
      '............',
      '.>......f...',
      '............',
      '.....##.....',
      '............',
      '...T....)...',
      '............',
    ],
  },

  // 4
  {
    id: 'split-decision',
    name: 'Split Decision',
    hint: 'Splitters send a copy of the beam out the side.',
    grid: [
      '............',
      '.....T......',
      '...#...#....',
      '............',
      '.>...s......',
      '........#...',
      '............',
      '............',
    ],
  },

  // 5
  {
    id: 'twin-cores',
    name: 'Twin Cores',
    hint: 'Charge both cores at the same time.',
    grid: [
      '............',
      '.....T......',
      '..#......#..',
      '............',
      '.>...s..T...',
      '............',
      '....#.......',
      '............',
    ],
  },

  // 6
  {
    id: 'relay',
    name: 'Relay',
    hint: 'Fixed mirrors can help, but they only face one way.',
    grid: [
      '............',
      '.>./....T...',
      '............',
      '.....##.....',
      '............',
      '...f....)...',
      '............',
      '............',
    ],
  },

  // 7
  {
    id: 'cross-circuit',
    name: 'Cross Circuit',
    hint: 'Chain the splitters to feed both cores.',
    grid: [
      '............',
      '....T.......',
      '......#.....',
      '............',
      '.>..s...S...',
      '......#.....',
      '..........#.',
      '........T...',
    ],
  },

  // 8
  {
    id: 'switchback',
    name: 'Switchback',
    hint: 'Follow the beam as it snakes around the board.',
    grid: [
      '............',
      '........#...',
      '..F../......',
      '............',
      '...#........',
      '../.....T...',
      '.>...)......',
      '......#.....',
    ],
  },

  // 9
  {
    id: 'prism-maze',
    name: 'Prism Maze',
    hint: 'Split the beam, then steer both paths home.',
    grid: [
      '............',
      '.T..f....T..',
      '......#.....',
      '............',
      '.>..s....)..',
      '..#.........',
      '.......#....',
      '............',
    ],
  },

  // 10
  {
    id: 'final-focus',
    name: 'Final Focus',
    hint: 'Every mirror, every splitter, every core.',
    grid: [
      '............',
      '.T.f......T.',
      '......#.....',
      '............',
      '>..s...S..).',
      '....#.......',
      '.....T.F.#..',
      '............',
    ],
  },
] as const;

const EXPECTED_ROWS = BOARD.ROWS;
const EXPECTED_COLS = BOARD.COLS;

function validateGrid(level: Level): void {
  if (level.grid.length !== EXPECTED_ROWS) {
    throw new Error(
      `Level ${level.id}: expected ${String(EXPECTED_ROWS)} rows, got ${String(level.grid.length)}`,
    );
  }

  for (let y = 0; y < level.grid.length; y++) {
    const row = level.grid[y];
    if (row.length !== EXPECTED_COLS) {
      throw new Error(
        `Level ${level.id}: row ${String(y)} expected ${String(EXPECTED_COLS)} columns, got ${String(row.length)}`,
      );
    }
  }
}

const EMITTER_BY_GLYPH: Record<string, Direction> = {
  '>': 'right',
  v: 'down',
  '<': 'left',
  '^': 'up',
};

function parseLevel(level: Level): LevelConfig {
  validateGrid(level);

  const walls: Cell[] = [];
  const targets: Cell[] = [];
  const pieces: LevelPiece[] = [];
  let emitter: LevelConfig['emitter'] | undefined;
  let emitterCount = 0;

  const counters = { mirror: 0, splitter: 0, fixed: 0 };

  const addPiece = (
    kind: LevelPiece['kind'],
    cell: Cell,
    orientation: MirrorOrientation,
    fixed: boolean,
  ): void => {
    let id: string;
    if (kind === 'splitter') {
      counters.splitter += 1;
      id = `splitter-${String(counters.splitter)}`;
    } else if (fixed) {
      counters.fixed += 1;
      id = `fixed-${String(counters.fixed)}`;
    } else {
      counters.mirror += 1;
      id = `m${String(counters.mirror)}`;
    }
    pieces.push({
      id,
      kind,
      cell,
      orientation,
      ...(fixed ? { fixed: true } : {}),
    });
  };

  for (let y = 0; y < level.grid.length; y++) {
    const row = level.grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const cell: Cell = { x, y };

      switch (ch) {
        case '.':
          break;
        case '#':
          walls.push(cell);
          break;
        case 'T':
          targets.push(cell);
          break;
        case '>':
        case 'v':
        case '<':
        case '^': {
          emitterCount += 1;
          emitter = { cell, direction: EMITTER_BY_GLYPH[ch] };
          break;
        }
        case '/':
          addPiece('mirror', cell, '/', false);
          break;
        case ')':
          addPiece('mirror', cell, '\\', false);
          break;
        case 'S':
          addPiece('splitter', cell, '/', false);
          break;
        case 's':
          addPiece('splitter', cell, '\\', false);
          break;
        case 'F':
          addPiece('mirror', cell, '/', true);
          break;
        case 'f':
          addPiece('mirror', cell, '\\', true);
          break;
        default:
          throw new Error(
            `Level ${level.id}: unknown glyph '${ch}' at (${String(x)},${String(y)})`,
          );
      }
    }
  }

  if (emitterCount !== 1) {
    throw new Error(
      `Level ${level.id}: expected exactly one emitter, found ${String(emitterCount)}`,
    );
  }

  if (!emitter) {
    throw new Error('Level ' + level.id + ': internal error: missing emitter');
  }

  return {
    id: level.id,
    name: level.name,
    hint: level.hint,
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: emitter,
    targets,
    walls,
    pieces,
  };
}

export const LEVELS: LevelConfig[] = LEVEL.map(parseLevel);
