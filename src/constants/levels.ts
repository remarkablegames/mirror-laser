import type {
  Cell,
  Direction,
  LevelConfig,
  LevelPiece,
  MirrorOrientation,
} from '../types';
import { BOARD } from './game';
import { HAS_TOUCHSCREEN } from './screen';

/**
 * All levels are authored as ASCII grids (BOARD.ROWS rows x BOARD.COLS columns)
 * instead of coordinate lists, so each level reads like a playable map.
 *
 * | Glyph | Description |
 * | --- | --- |
 * | . | empty |
 * | # | wall |
 * | ◎ | target |
 * | × | hazard |
 * | → | emitter facing right |
 * | ↓ | emitter facing down |
 * | ← | emitter facing left |
 * | ↑ | emitter facing up |
 * | / | rotatable mirror |
 * | ∖ | rotatable mirror |
 * | ↔ | rotatable splitter (orientation `/`) |
 * | ↕ | rotatable splitter (orientation `\`) |
 * | ⫽ | fixed mirror |
 * | ⧵ | fixed mirror |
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
    hint: `${HAS_TOUCHSCREEN ? 'Tap' : 'Click'} the mirror to rotate it. Guide the beam to the green core.`,
    grid: [
      '............',
      '............',
      '...#...◎....',
      '....#.......',
      '............',
      '..........#.',
      '.→.....∖....',
      '............',
    ],
  },

  // 2
  {
    id: 'ricochet',
    name: 'Ricochet',
    hint: 'Bend the beam through both mirrors. Walls block beams.',
    grid: [
      '.........#..',
      '............',
      '.→......./..',
      '....#.......',
      '............',
      '......#.....',
      '.◎.......∖..',
      '............',
    ],
  },

  // 3
  {
    id: 'anchored',
    name: 'Anchored',
    hint: 'Gold mirrors are fixed.',
    grid: [
      '............',
      '.∖.......◎..',
      '............',
      '............',
      '.→...⧵...#..',
      '............',
      '............',
      './...∖.../..',
    ],
  },

  // 4
  {
    id: 'split-decision',
    name: 'Split Decision',
    hint: 'Split the beam and avoid the red hazard.',
    grid: [
      '.....↓......',
      '..◎......#..',
      '............',
      '............',
      '../..↕.../..',
      '.........×..',
      '..×..#......',
      '............',
    ],
  },

  // 5
  {
    id: 'twin-cores',
    name: 'Twin Cores',
    hint: 'Charge both green cores.',
    grid: [
      '.....↓......',
      '..◎.×...∖./.',
      '............',
      '............',
      '../..↕....◎.',
      '............',
      '...../..⫽.#.',
      '..×.........',
    ],
  },

  // 6
  {
    id: 'prism-maze',
    name: 'Prism Maze',
    hint: 'Split the beam and charge all green cores.',
    grid: [
      '......↓.....',
      '...#........',
      '.×..........',
      '×∖.↕..↕...◎.',
      '............',
      '............',
      '◎↕.↕..↕...◎.',
      '.◎....◎.....',
    ],
  },

  // 7
  {
    id: 'switchback',
    name: 'Switchback',
    hint: 'Snake the beam around to the core.',
    grid: [
      '/........../',
      '............',
      '..⫽/...#.◎..',
      '............',
      '/.∖....#././',
      '............',
      '.→.∖.....#.×',
      '∖........../',
    ],
  },

  // 8
  {
    id: 'relay',
    name: 'Relay',
    hint: 'Chain the mirrors.',
    grid: [
      '.⫽........∖.',
      '.→./.∖.⧵..×.',
      '............',
      '.∖./...∖....',
      '.....⧵....↕.',
      '.⧵......../.',
      '.../.◎......',
      '............',
    ],
  },

  // 9
  {
    id: 'split-focus',
    name: 'Split Focus',
    hint: 'Every mirror, every splitter, every core.',
    grid: [
      '∖./...◎.....',
      '.........×⧵.',
      '....#.↕../..',
      '............',
      '→./...↔.....',
      '.........◎..',
      '∖./...↕.../.',
      '..........◎.',
    ],
  },

  // 10
  {
    id: 'cross-circuit',
    name: 'Cross Circuit',
    hint: 'Split to charge all cores.',
    grid: [
      '...∖.↓..../.',
      '.×.∖...↕....',
      '.∖...↕....◎.',
      '..........#.',
      '.↔.↔....../.',
      '..◎..↕...◎..',
      '.◎./...↕.∖..',
      '.....◎....∖.',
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
  '→': 'right',
  '↓': 'down',
  '←': 'left',
  '↑': 'up',
} as const;

function parseLevel(level: Level): LevelConfig {
  validateGrid(level);

  const walls: Cell[] = [];
  const targets: Cell[] = [];
  const hazards: Cell[] = [];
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
      const character = row[x];
      const cell: Cell = { x, y };

      switch (character) {
        case '.':
          break;

        case '#':
          walls.push(cell);
          break;

        case '◎':
          targets.push(cell);
          break;

        case '×':
          hazards.push(cell);
          break;

        case '→':
        case '↓':
        case '←':
        case '↑': {
          emitterCount += 1;
          emitter = { cell, direction: EMITTER_BY_GLYPH[character] };
          break;
        }

        case '/':
          addPiece('mirror', cell, '/', false);
          break;

        case '∖':
          addPiece('mirror', cell, '\\', false);
          break;

        case '↔':
          addPiece('splitter', cell, '/', false);
          break;

        case '↕':
          addPiece('splitter', cell, '\\', false);
          break;

        case '⫽':
          addPiece('mirror', cell, '/', true);
          break;

        case '⧵':
          addPiece('mirror', cell, '\\', true);
          break;

        default:
          throw new Error(
            `Level ${level.id}: unknown glyph '${character}' at (${String(x)},${String(y)})`,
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
    hazards,
    walls,
    pieces,
  };
}

export const LEVELS: LevelConfig[] = LEVEL.map(parseLevel);

export const LEVELS_COUNT = LEVEL.length;
export const LEVELS_MAX = LEVEL.length - 1;
