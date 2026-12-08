export type Direction = 'up' | 'right' | 'down' | 'left';

export type MirrorOrientation = '/' | '\\';

export type PieceKind = 'mirror' | 'splitter';

export interface Cell {
  x: number;
  y: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface LevelPiece {
  id: string;
  kind: PieceKind;
  cell: Cell;
  orientation: MirrorOrientation;
  fixed?: boolean;
}

export interface LevelConfig {
  id: string;
  name: string;
  hint: string;
  cols: number;
  rows: number;
  emitter: {
    cell: Cell;
    direction: Direction;
  };
  targets: Cell[];
  hazards: Cell[];
  walls: Cell[];
  pieces: LevelPiece[];
}

export interface BeamSegment {
  from: Point;
  to: Point;
}

export interface BeamTrace {
  segments: BeamSegment[];
  litTargets: Set<string>;
  hitHazards: Set<string>;
  litPieces: Set<string>;
}

export type OrientationMap = ReadonlyMap<string, MirrorOrientation>;
