import type {
  BeamSegment,
  BeamTrace,
  Cell,
  Direction,
  LevelConfig,
  MirrorOrientation,
  OrientationMap,
  Point,
} from '../types';

const DIRECTION_VECTOR: Record<Direction, Cell> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

const REFLECTION: Record<MirrorOrientation, Record<Direction, Direction>> = {
  '/': {
    up: 'right',
    right: 'up',
    down: 'left',
    left: 'down',
  },
  '\\': {
    up: 'left',
    right: 'down',
    down: 'right',
    left: 'up',
  },
};

interface Ray {
  cell: Cell;
  direction: Direction;
  entry: Point;
}

function cellKey(cell: Cell): string {
  return `${String(cell.x)},${String(cell.y)}`;
}

function edgePoint(cell: Cell, direction: Direction): Point {
  const center = cellCenter(cell);

  switch (direction) {
    case 'up':
      return { x: center.x, y: cell.y };
    case 'right':
      return { x: cell.x + 1, y: center.y };
    case 'down':
      return { x: center.x, y: cell.y + 1 };
    case 'left':
      return { x: cell.x, y: center.y };
  }
}

function cellCenter(cell: Cell): Point {
  return { x: cell.x + 0.5, y: cell.y + 0.5 };
}

function step(cell: Cell, direction: Direction): Cell {
  const vector = DIRECTION_VECTOR[direction];
  return { x: cell.x + vector.x, y: cell.y + vector.y };
}

function isInside(cell: Cell, level: LevelConfig): boolean {
  return (
    cell.x >= 0 && cell.x < level.cols && cell.y >= 0 && cell.y < level.rows
  );
}

function addSegment(segments: BeamSegment[], from: Point, to: Point): void {
  if (from.x === to.x && from.y === to.y) {
    return;
  }
  segments.push({ from, to });
}

function reflectedDirection(
  direction: Direction,
  orientation: MirrorOrientation,
): Direction {
  return REFLECTION[orientation][direction];
}

export function traceLaser(
  level: LevelConfig,
  orientations: OrientationMap,
): BeamTrace {
  const segments: BeamSegment[] = [];
  const litTargets = new Set<string>();
  const hitHazards = new Set<string>();
  const litPieces = new Set<string>();
  const processed = new Set<string>();
  const targets = new Set(level.targets.map(cellKey));
  const hazards = new Set(level.hazards.map(cellKey));
  const blocked = new Set(level.walls.map(cellKey));
  const pieces = new Map(
    level.pieces.map((piece) => [cellKey(piece.cell), piece]),
  );

  const emitterCenter = cellCenter(level.emitter.cell);
  const emitterEdge = edgePoint(level.emitter.cell, level.emitter.direction);
  addSegment(segments, emitterCenter, emitterEdge);

  const queue: Ray[] = [];
  const firstCell = step(level.emitter.cell, level.emitter.direction);

  if (isInside(firstCell, level) && !blocked.has(cellKey(firstCell))) {
    queue.push({
      cell: firstCell,
      direction: level.emitter.direction,
      entry: emitterEdge,
    });
  }

  for (const ray of queue) {
    if (!isInside(ray.cell, level) || blocked.has(cellKey(ray.cell))) {
      continue;
    }

    const stateKey = `${cellKey(ray.cell)}:${ray.direction}`;
    if (processed.has(stateKey)) {
      continue;
    }
    processed.add(stateKey);

    const center = cellCenter(ray.cell);
    addSegment(segments, ray.entry, center);

    const piece = pieces.get(cellKey(ray.cell));
    if (piece) {
      litPieces.add(piece.id);
    }

    if (targets.has(cellKey(ray.cell))) {
      litTargets.add(cellKey(ray.cell));
      continue;
    }

    if (hazards.has(cellKey(ray.cell))) {
      hitHazards.add(cellKey(ray.cell));
      continue;
    }

    const directions = piece
      ? piece.kind === 'splitter'
        ? [
            ray.direction,
            reflectedDirection(
              ray.direction,
              orientations.get(piece.id) ?? piece.orientation,
            ),
          ]
        : [
            reflectedDirection(
              ray.direction,
              orientations.get(piece.id) ?? piece.orientation,
            ),
          ]
      : [ray.direction];

    for (const direction of new Set(directions)) {
      const exit = edgePoint(ray.cell, direction);
      addSegment(segments, center, exit);

      const nextCell = step(ray.cell, direction);
      if (isInside(nextCell, level) && !blocked.has(cellKey(nextCell))) {
        queue.push({
          cell: nextCell,
          direction,
          entry: exit,
        });
      }
    }
  }

  return { segments, litTargets, hitHazards, litPieces };
}
