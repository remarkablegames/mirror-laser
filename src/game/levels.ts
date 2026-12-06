import { BOARD } from '../constants';
import type { LevelConfig } from './types';

/**
 * All levels use the same board dimensions so the grid stays readable.
 * Coordinates are zero-based and start at the top-left.
 */
export const LEVELS: LevelConfig[] = [
  {
    id: 'first-light',
    name: 'First Light',
    hint: 'Click the mirror to rotate it. Guide the beam into the core.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 6 }, direction: 'right' },
    targets: [{ x: 7, y: 2 }],
    walls: [
      { x: 3, y: 2 },
      { x: 4, y: 3 },
      { x: 10, y: 5 },
    ],
    pieces: [
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 7, y: 6 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'ricochet',
    name: 'Ricochet',
    hint: 'Bend the beam through both mirrors.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 1 }, direction: 'right' },
    targets: [{ x: 9, y: 5 }],
    walls: [
      { x: 6, y: 3 },
      { x: 8, y: 3 },
      { x: 2, y: 4 },
    ],
    pieces: [
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 4, y: 1 },
        orientation: '/',
      },
      {
        id: 'm2',
        kind: 'mirror',
        cell: { x: 4, y: 5 },
        orientation: '/',
      },
    ],
  },
  {
    id: 'anchored',
    name: 'Anchored',
    hint: 'Gold mirrors are fixed. Rotate the cyan one to reach the core.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 2 }, direction: 'right' },
    targets: [{ x: 3, y: 6 }],
    walls: [
      { x: 5, y: 4 },
      { x: 6, y: 4 },
    ],
    pieces: [
      {
        id: 'fixed-1',
        kind: 'mirror',
        cell: { x: 8, y: 2 },
        orientation: '\\',
        fixed: true,
      },
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 8, y: 6 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'split-decision',
    name: 'Split Decision',
    hint: 'Splitters send a copy of the beam out the side.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 4 }, direction: 'right' },
    targets: [{ x: 5, y: 1 }],
    walls: [
      { x: 3, y: 2 },
      { x: 7, y: 2 },
      { x: 8, y: 5 },
    ],
    pieces: [
      {
        id: 'splitter-1',
        kind: 'splitter',
        cell: { x: 5, y: 4 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'twin-cores',
    name: 'Twin Cores',
    hint: 'Charge both cores at the same time.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 4 }, direction: 'right' },
    targets: [
      { x: 5, y: 1 },
      { x: 8, y: 4 },
    ],
    walls: [
      { x: 9, y: 2 },
      { x: 2, y: 2 },
      { x: 4, y: 6 },
    ],
    pieces: [
      {
        id: 'splitter-1',
        kind: 'splitter',
        cell: { x: 5, y: 4 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'relay',
    name: 'Relay',
    hint: 'Fixed mirrors can help, but they only face one way.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 1 }, direction: 'right' },
    targets: [{ x: 8, y: 1 }],
    walls: [
      { x: 5, y: 3 },
      { x: 6, y: 3 },
    ],
    pieces: [
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 3, y: 1 },
        orientation: '/',
      },
      {
        id: 'fixed-1',
        kind: 'mirror',
        cell: { x: 3, y: 5 },
        orientation: '\\',
        fixed: true,
      },
      {
        id: 'm2',
        kind: 'mirror',
        cell: { x: 8, y: 5 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'cross-circuit',
    name: 'Cross Circuit',
    hint: 'Chain the splitters to feed both cores.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 4 }, direction: 'right' },
    targets: [
      { x: 4, y: 1 },
      { x: 8, y: 7 },
    ],
    walls: [
      { x: 6, y: 2 },
      { x: 6, y: 5 },
      { x: 10, y: 6 },
    ],
    pieces: [
      {
        id: 'splitter-1',
        kind: 'splitter',
        cell: { x: 4, y: 4 },
        orientation: '\\',
      },
      {
        id: 'splitter-2',
        kind: 'splitter',
        cell: { x: 8, y: 4 },
        orientation: '/',
      },
    ],
  },
  {
    id: 'switchback',
    name: 'Switchback',
    hint: 'Follow the beam as it snakes around the board.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 6 }, direction: 'right' },
    targets: [{ x: 8, y: 5 }],
    walls: [
      { x: 3, y: 4 },
      { x: 8, y: 1 },
      { x: 6, y: 7 },
    ],
    pieces: [
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 5, y: 6 },
        orientation: '\\',
      },
      {
        id: 'm2',
        kind: 'mirror',
        cell: { x: 5, y: 2 },
        orientation: '/',
      },
      {
        id: 'fixed-1',
        kind: 'mirror',
        cell: { x: 2, y: 2 },
        orientation: '/',
        fixed: true,
      },
      {
        id: 'm3',
        kind: 'mirror',
        cell: { x: 2, y: 5 },
        orientation: '/',
      },
    ],
  },
  {
    id: 'prism-maze',
    name: 'Prism Maze',
    hint: 'Split the beam, then steer both paths home.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 1, y: 4 }, direction: 'right' },
    targets: [
      { x: 1, y: 1 },
      { x: 9, y: 1 },
    ],
    walls: [
      { x: 6, y: 2 },
      { x: 2, y: 5 },
      { x: 7, y: 6 },
    ],
    pieces: [
      {
        id: 'splitter-1',
        kind: 'splitter',
        cell: { x: 4, y: 4 },
        orientation: '\\',
      },
      {
        id: 'fixed-1',
        kind: 'mirror',
        cell: { x: 4, y: 1 },
        orientation: '\\',
        fixed: true,
      },
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 9, y: 4 },
        orientation: '\\',
      },
    ],
  },
  {
    id: 'final-focus',
    name: 'Final Focus',
    hint: 'Every mirror, every splitter, every core.',
    cols: BOARD.COLS,
    rows: BOARD.ROWS,
    emitter: { cell: { x: 0, y: 4 }, direction: 'right' },
    targets: [
      { x: 1, y: 1 },
      { x: 10, y: 1 },
      { x: 5, y: 6 },
    ],
    walls: [
      { x: 6, y: 2 },
      { x: 4, y: 5 },
      { x: 9, y: 6 },
    ],
    pieces: [
      {
        id: 'splitter-1',
        kind: 'splitter',
        cell: { x: 3, y: 4 },
        orientation: '\\',
      },
      {
        id: 'splitter-2',
        kind: 'splitter',
        cell: { x: 7, y: 4 },
        orientation: '/',
      },
      {
        id: 'fixed-1',
        kind: 'mirror',
        cell: { x: 3, y: 1 },
        orientation: '\\',
        fixed: true,
      },
      {
        id: 'fixed-2',
        kind: 'mirror',
        cell: { x: 7, y: 6 },
        orientation: '/',
        fixed: true,
      },
      {
        id: 'm1',
        kind: 'mirror',
        cell: { x: 10, y: 4 },
        orientation: '\\',
      },
    ],
  },
];
