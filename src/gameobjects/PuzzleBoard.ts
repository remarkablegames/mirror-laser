import Phaser from 'phaser';

import { BOARD, COLORS, DEPTH, KEY } from '../constants';
import type {
  Cell,
  Direction,
  LevelConfig,
  LevelPiece,
  MirrorOrientation,
} from '../types';
import { playSound, traceLaser } from '../utils';
import { LaserBeam } from './LaserBeam';
import { MirrorPiece } from './MirrorPiece';

export interface BoardState {
  moves: number;
  hitTargets: number;
  totalTargets: number;
}

export interface PuzzleBoardOptions {
  onStateChange?: (state: BoardState) => void;
  onSolved?: (moves: number) => void;
  onFailed?: (moves: number) => void;
}

const DIRECTION_ANGLE: Record<Direction, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: 270,
};

function cellKey(cell: Cell): string {
  return `${String(cell.x)},${String(cell.y)}`;
}

function toggleOrientation(orientation: MirrorOrientation): MirrorOrientation {
  return orientation === '/' ? '\\' : '/';
}

type BeamNodeKind = 'target' | 'hazard';

const BEAM_NODE_PALETTE: Record<BeamNodeKind, { color: number; dim: number }> =
  {
    target: { color: COLORS.TARGET, dim: COLORS.TARGET_DIM },
    hazard: { color: COLORS.DANGER, dim: COLORS.DANGER_DIM },
  };

class BeamNode extends Phaser.GameObjects.Container {
  private readonly kind: BeamNodeKind;
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly spinRing: Phaser.GameObjects.Graphics;
  private readonly rings: Phaser.GameObjects.Graphics;
  private readonly spinTween: Phaser.Tweens.Tween;
  private pulseTween: Phaser.Tweens.Tween | null = null;
  private powered = false;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: BeamNodeKind) {
    super(scene, x, y);

    this.kind = kind;
    this.glow = new Phaser.GameObjects.Arc(
      scene,
      0,
      0,
      28,
      0,
      360,
      false,
      BEAM_NODE_PALETTE[kind].color,
      0,
    );
    this.glow.setBlendMode(Phaser.BlendModes.ADD);
    this.add(this.glow);

    this.spinRing = new Phaser.GameObjects.Graphics(scene);
    this.add(this.spinRing);

    this.rings = new Phaser.GameObjects.Graphics(scene);
    this.add(this.rings);

    this.draw();
    this.spinTween = scene.tweens.add({
      targets: this.spinRing,
      angle: 360,
      duration: 18000,
      repeat: -1,
      ease: 'Linear',
    });
  }

  isPowered(): boolean {
    return this.powered;
  }

  setPowered(powered: boolean): void {
    if (this.powered === powered) {
      return;
    }

    this.powered = powered;
    this.draw();
    this.scene.tweens.killTweensOf(this.glow);
    this.pulseTween?.remove();
    this.pulseTween = null;

    if (powered) {
      this.glow.setAlpha(0.1).setScale(0.9);
      this.pulseTween = this.scene.tweens.add({
        targets: this.glow,
        alpha: { from: 0.1, to: 0.28 },
        scale: { from: 0.9, to: 1.18 },
        duration: this.kind === 'hazard' ? 620 : 850,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.scene.tweens.add({
        targets: this,
        scale: { from: 1.16, to: 1 },
        duration: 260,
        ease: 'Back.easeOut',
      });
    } else {
      this.glow.setAlpha(0).setScale(1);
    }
  }

  override destroy(fromScene?: boolean): void {
    this.scene.tweens.killTweensOf([this.glow, this.spinRing, this]);
    this.spinTween.remove();
    this.pulseTween?.remove();
    super.destroy(fromScene);
  }

  private draw(): void {
    const palette = BEAM_NODE_PALETTE[this.kind];
    const color = this.powered ? palette.color : palette.dim;
    const opacity = this.powered ? 1 : 0.62;

    this.spinRing.clear();
    this.spinRing.lineStyle(1.5, color, opacity);
    for (let index = 0; index < 6; index++) {
      const start = (Math.PI / 3) * index + 0.12;
      const end = start + Math.PI / 3 - 0.24;
      this.spinRing.beginPath();
      this.spinRing.arc(0, 0, 23, start, end);
      this.spinRing.strokePath();
    }

    this.rings.clear();
    this.rings.fillStyle(color, this.powered ? 0.13 : 0.045);
    this.rings.fillCircle(0, 0, 18);
    this.rings.lineStyle(1.4, color, opacity);
    this.rings.strokeCircle(0, 0, 16);
    this.rings.lineStyle(1, color, opacity * 0.8);
    this.rings.strokeCircle(0, 0, 9);

    if (this.kind === 'target') {
      this.rings.fillStyle(color, opacity);
      this.rings.fillCircle(0, 0, 4);
    } else {
      this.rings.lineStyle(
        2.2,
        this.powered ? COLORS.DANGER_CORE : color,
        opacity,
      );
      this.rings.lineBetween(-5, -5, 5, 5);
      this.rings.lineBetween(5, -5, -5, 5);
    }

    this.rings.lineStyle(1.2, color, opacity * 0.7);
    this.rings.lineBetween(0, -29, 0, -25);
    this.rings.lineBetween(0, 25, 0, 29);
    this.rings.lineBetween(-29, 0, -25, 0);
    this.rings.lineBetween(25, 0, 29, 0);
  }
}

export class PuzzleBoard extends Phaser.GameObjects.Container {
  private readonly level: LevelConfig;
  private readonly options: PuzzleBoardOptions;
  private readonly beam: LaserBeam;
  private readonly orientations = new Map<string, MirrorOrientation>();
  private readonly initialOrientations = new Map<string, MirrorOrientation>();
  private readonly pieces = new Map<string, MirrorPiece>();
  private readonly targets = new Map<string, BeamNode>();
  private readonly hazards = new Map<string, BeamNode>();
  private emitterTween: Phaser.Tweens.Tween | null = null;
  private moves = 0;
  private solved = false;
  private failed = false;
  private interactiveEnabled = true;
  private hitTargets = 0;

  constructor(
    scene: Phaser.Scene,
    level: LevelConfig,
    options: PuzzleBoardOptions,
  ) {
    super(scene, BOARD.X, BOARD.Y);

    this.level = level;
    this.options = options;
    this.beam = new LaserBeam(scene);

    for (const piece of level.pieces) {
      this.orientations.set(piece.id, piece.orientation);
      this.initialOrientations.set(piece.id, piece.orientation);
    }

    this.setDepth(DEPTH.BOARD);
    this.buildBoard();
    this.setSize(level.cols * BOARD.CELL_SIZE, level.rows * BOARD.CELL_SIZE);
    scene.add.existing(this);

    this.evaluate();
    this.options.onStateChange?.(this.getState());
  }

  getState(): BoardState {
    return {
      moves: this.moves,
      hitTargets: this.hitTargets,
      totalTargets: this.level.targets.length,
    };
  }

  setInteractiveEnabled(enabled: boolean): void {
    this.interactiveEnabled = enabled;
    for (const piece of this.pieces.values()) {
      piece.setInteractiveEnabled(enabled);
    }
  }

  reset(): void {
    this.moves = 0;
    this.solved = false;
    this.failed = false;
    this.setInteractiveEnabled(true);

    for (const piece of this.level.pieces) {
      const orientation =
        this.initialOrientations.get(piece.id) ?? piece.orientation;
      this.orientations.set(piece.id, orientation);
      this.pieces.get(piece.id)?.setOrientation(orientation, false);
    }

    this.evaluate();
    this.options.onStateChange?.(this.getState());
  }

  override destroy(fromScene?: boolean): void {
    this.emitterTween?.remove();
    for (const target of this.targets.values()) {
      target.destroy();
    }
    this.targets.clear();

    for (const hazard of this.hazards.values()) {
      hazard.destroy();
    }
    this.hazards.clear();

    for (const piece of this.pieces.values()) {
      piece.destroy();
    }
    this.pieces.clear();

    super.destroy(fromScene);
  }

  private handlePieceClick = (piece: LevelPiece): void => {
    if (!this.interactiveEnabled || this.solved || this.failed) {
      return;
    }

    const current = this.orientations.get(piece.id) ?? piece.orientation;
    const next = toggleOrientation(current);

    this.orientations.set(piece.id, next);
    this.pieces.get(piece.id)?.setOrientation(next, true);
    this.moves += 1;

    const result = this.evaluate(true);
    this.options.onStateChange?.(this.getState());

    if (result === 'failed') {
      this.options.onFailed?.(this.moves);
    } else if (result === 'solved') {
      this.options.onSolved?.(this.moves);
    }
  };

  private evaluate(playEffects = false): 'solved' | 'failed' | null {
    const trace = traceLaser(this.level, this.orientations);
    const cellSize = BOARD.CELL_SIZE;

    this.beam.draw(
      trace.segments.map((segment) => ({
        from: {
          x: segment.from.x * cellSize,
          y: segment.from.y * cellSize,
        },
        to: {
          x: segment.to.x * cellSize,
          y: segment.to.y * cellSize,
        },
      })),
    );

    let targetLit = false;
    for (const [key, target] of this.targets) {
      const lit = trace.litTargets.has(key);
      if (playEffects && lit && !target.isPowered()) {
        targetLit = true;
      }
      target.setPowered(lit);
    }

    if (targetLit) {
      playSound(this.scene, KEY.AUDIO.TARGET);
    }

    for (const [key, hazard] of this.hazards) {
      hazard.setPowered(trace.hitHazards.has(key));
    }

    for (const piece of this.level.pieces) {
      this.pieces.get(piece.id)?.setLit(trace.litPieces.has(piece.id));
    }

    this.hitTargets = trace.litTargets.size;
    const failed = trace.hitHazards.size > 0;
    this.solved = !failed && this.hitTargets === this.level.targets.length;
    this.failed = failed;

    if (failed || this.solved) {
      this.setInteractiveEnabled(false);
    }

    if (failed) {
      return 'failed';
    }

    return this.solved ? 'solved' : null;
  }

  private buildBoard(): void {
    const width = this.level.cols * BOARD.CELL_SIZE;
    const height = this.level.rows * BOARD.CELL_SIZE;
    const background = new Phaser.GameObjects.Graphics(this.scene);

    background.fillStyle(COLORS.BORDER, 0.04);
    background.fillRoundedRect(-10, -10, width + 20, height + 20, 20);
    background.lineStyle(10, COLORS.BORDER, 0.035);
    background.strokeRoundedRect(-8, -8, width + 16, height + 16, 18);
    background.fillStyle(COLORS.BOARD, 1);
    background.fillRoundedRect(-4, -4, width + 8, height + 8, 16);
    background.fillStyle(COLORS.BOARD_INNER, 1);
    background.fillRoundedRect(0, 0, width, height, 13);

    for (let y = 0; y < this.level.rows; y++) {
      for (let x = 0; x < this.level.cols; x++) {
        if ((x + y) % 2 === 0) {
          background.fillStyle(COLORS.GRID, 0.1);
          background.fillRect(
            x * BOARD.CELL_SIZE,
            y * BOARD.CELL_SIZE,
            BOARD.CELL_SIZE,
            BOARD.CELL_SIZE,
          );
        }
      }
    }

    background.lineStyle(1, COLORS.GRID, 0.52);
    for (let x = 1; x < this.level.cols; x++) {
      background.lineBetween(
        x * BOARD.CELL_SIZE,
        0,
        x * BOARD.CELL_SIZE,
        height,
      );
    }
    for (let y = 1; y < this.level.rows; y++) {
      background.lineBetween(
        0,
        y * BOARD.CELL_SIZE,
        width,
        y * BOARD.CELL_SIZE,
      );
    }

    background.lineStyle(1.5, COLORS.BORDER, 0.62);
    background.strokeRoundedRect(0, 0, width, height, 13);

    this.drawCornerBrackets(background, width, height);
    this.add(background);

    const walls = new Phaser.GameObjects.Graphics(this.scene);
    this.drawWalls(walls);
    this.add(walls);

    this.add(this.createEmitter());
    this.createTargets();
    this.createHazards();
    this.createPieces();
    // The beam renders above the emitter so it can pass back through the source.
    this.add(this.beam);
  }

  private drawCornerBrackets(
    graphics: Phaser.GameObjects.Graphics,
    width: number,
    height: number,
  ): void {
    const length = 20;
    const inset = 7;

    graphics.lineStyle(2, COLORS.MIRROR, 0.38);
    graphics.lineBetween(inset, inset + length, inset, inset);
    graphics.lineBetween(inset, inset, inset + length, inset);
    graphics.lineBetween(width - inset - length, inset, width - inset, inset);
    graphics.lineBetween(width - inset, inset, width - inset, inset + length);
    graphics.lineBetween(inset, height - inset - length, inset, height - inset);
    graphics.lineBetween(inset, height - inset, inset + length, height - inset);
    graphics.lineBetween(
      width - inset - length,
      height - inset,
      width - inset,
      height - inset,
    );
    graphics.lineBetween(
      width - inset,
      height - inset - length,
      width - inset,
      height - inset,
    );
  }

  private drawWalls(graphics: Phaser.GameObjects.Graphics): void {
    const cellSize = BOARD.CELL_SIZE;

    for (const wall of this.level.walls) {
      const x = wall.x * cellSize;
      const y = wall.y * cellSize;

      graphics.fillStyle(COLORS.WALL, 1);
      graphics.fillRoundedRect(x + 6, y + 6, cellSize - 12, cellSize - 12, 7);
      graphics.lineStyle(1.2, COLORS.WALL_EDGE, 0.9);
      graphics.strokeRoundedRect(x + 6, y + 6, cellSize - 12, cellSize - 12, 7);

      graphics.lineStyle(1, COLORS.WALL_EDGE, 0.38);
      graphics.lineBetween(x + 15, y + cellSize - 17, x + 23, y + 17);
      graphics.lineBetween(x + 23, y + cellSize - 17, x + 31, y + 17);

      graphics.fillStyle(COLORS.WALL_EDGE, 0.65);
      graphics.fillCircle(x + cellSize / 2, y + cellSize / 2, 2);
    }
  }

  private createEmitter(): Phaser.GameObjects.Container {
    const cellSize = BOARD.CELL_SIZE;
    const emitter = new Phaser.GameObjects.Container(
      this.scene,
      this.level.emitter.cell.x * cellSize + cellSize / 2,
      this.level.emitter.cell.y * cellSize + cellSize / 2,
    );
    emitter.setAngle(DIRECTION_ANGLE[this.level.emitter.direction]);

    const glow = new Phaser.GameObjects.Arc(
      this.scene,
      2,
      0,
      29,
      0,
      360,
      false,
      COLORS.BEAM,
      0.08,
    );
    glow.setBlendMode(Phaser.BlendModes.ADD);
    emitter.add(glow);

    const body = new Phaser.GameObjects.Graphics(this.scene);
    body.fillStyle(COLORS.BOARD, 1);
    body.fillRoundedRect(-23, -16, 46, 32, 10);
    body.lineStyle(1.4, COLORS.EMITTER, 0.8);
    body.strokeRoundedRect(-23, -16, 46, 32, 10);

    body.fillStyle(COLORS.EMITTER, 0.22);
    body.fillRoundedRect(13, -9, 16, 18, 4);
    body.lineStyle(1.2, COLORS.EMITTER, 0.9);
    body.strokeRoundedRect(13, -9, 16, 18, 4);

    body.fillStyle(COLORS.BEAM_CORE, 1);
    body.fillCircle(22, 0, 4);
    body.fillStyle(COLORS.EMITTER, 0.8);
    body.fillCircle(-8, 0, 6);
    body.lineStyle(1, COLORS.EMITTER_DIM, 0.8);
    body.strokeCircle(-8, 0, 9);
    emitter.add(body);

    this.emitterTween = this.scene.tweens.add({
      targets: glow,
      alpha: { from: 0.05, to: 0.18 },
      scale: { from: 0.9, to: 1.15 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    return emitter;
  }

  private createTargets(): void {
    const cellSize = BOARD.CELL_SIZE;

    for (const target of this.level.targets) {
      const node = new BeamNode(
        this.scene,
        target.x * cellSize + cellSize / 2,
        target.y * cellSize + cellSize / 2,
        'target',
      );
      this.targets.set(cellKey(target), node);
      this.add(node);
    }
  }

  private createHazards(): void {
    const cellSize = BOARD.CELL_SIZE;

    for (const hazard of this.level.hazards) {
      const node = new BeamNode(
        this.scene,
        hazard.x * cellSize + cellSize / 2,
        hazard.y * cellSize + cellSize / 2,
        'hazard',
      );
      this.hazards.set(cellKey(hazard), node);
      this.add(node);
    }
  }

  private createPieces(): void {
    for (const piece of this.level.pieces) {
      const mirror = new MirrorPiece(
        this.scene,
        piece,
        BOARD.CELL_SIZE,
        this.handlePieceClick,
      );
      this.pieces.set(piece.id, mirror);
      this.add(mirror);
    }
  }
}
