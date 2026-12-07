import Phaser from 'phaser';

import { COLORS, KEY } from '../constants';
import type { LevelPiece, MirrorOrientation } from '../types';
import { playHoverSound, playSound } from '../utils';

type PieceClickHandler = (piece: LevelPiece) => void;

export class MirrorPiece extends Phaser.GameObjects.Container {
  private readonly piece: LevelPiece;
  private readonly color: number;
  private readonly coreColor: number;
  private readonly rotor: Phaser.GameObjects.Container;
  private readonly hoverGlow: Phaser.GameObjects.Graphics;
  private readonly litGlow: Phaser.GameObjects.Graphics;
  private hitZone: Phaser.GameObjects.Rectangle | null = null;
  private targetAngle: number;
  private interactiveEnabled = true;
  private hovered = false;

  constructor(
    scene: Phaser.Scene,
    piece: LevelPiece,
    cellSize: number,
    onClick: PieceClickHandler,
  ) {
    super(
      scene,
      piece.cell.x * cellSize + cellSize / 2,
      piece.cell.y * cellSize + cellSize / 2,
    );

    this.piece = piece;
    this.color =
      piece.kind === 'splitter'
        ? COLORS.SPLITTER
        : piece.fixed
          ? COLORS.FIXED
          : COLORS.MIRROR;
    this.coreColor =
      piece.kind === 'splitter' ? COLORS.SPLITTER_CORE : COLORS.MIRROR_CORE;
    this.targetAngle = piece.orientation === '/' ? 0 : 90;

    this.litGlow = new Phaser.GameObjects.Graphics(scene);
    this.add(this.litGlow);
    this.drawLitGlow();

    const plate = new Phaser.GameObjects.Graphics(scene);
    this.add(plate);
    this.drawPlate(plate, cellSize);

    this.rotor = new Phaser.GameObjects.Container(scene, 0, 0);
    this.rotor.setAngle(this.targetAngle);
    this.add(this.rotor);

    const rotorGraphics = new Phaser.GameObjects.Graphics(scene);
    this.rotor.add(rotorGraphics);
    this.drawRotor(rotorGraphics);

    this.hoverGlow = new Phaser.GameObjects.Graphics(scene);
    this.hoverGlow.setVisible(false);
    this.add(this.hoverGlow);
    this.drawHoverGlow(cellSize);

    if (!piece.fixed) {
      const hitZone = new Phaser.GameObjects.Rectangle(
        scene,
        0,
        0,
        cellSize - 6,
        cellSize - 6,
        0xffffff,
        0,
      );
      this.add(hitZone);
      hitZone.setInteractive({ useHandCursor: true });
      hitZone.on('pointerover', () => {
        this.setHovered(true);
        playHoverSound(this.scene, KEY.AUDIO.MIRROR_HOVER);
      });
      hitZone.on('pointerout', () => {
        this.setHovered(false);
      });
      hitZone.on('pointerdown', () => {
        if (this.interactiveEnabled) {
          playSound(this.scene, KEY.AUDIO.MIRROR_ROTATE);
          onClick(this.piece);
        }
      });
      this.hitZone = hitZone;
    }

    scene.add.existing(this);
  }

  setOrientation(orientation: MirrorOrientation, animate: boolean): void {
    this.scene.tweens.killTweensOf(this.rotor);

    if (animate) {
      this.targetAngle += 90;
      this.scene.tweens.add({
        targets: this.rotor,
        angle: this.targetAngle,
        duration: 120,
        ease: 'Cubic.easeOut',
      });
    } else {
      this.targetAngle = orientation === '/' ? 0 : 90;
      this.rotor.setAngle(this.targetAngle);
    }
  }

  setInteractiveEnabled(enabled: boolean): void {
    this.interactiveEnabled = enabled;

    if (this.hitZone?.input) {
      this.hitZone.input.enabled = enabled;
    }

    if (!enabled) {
      this.setHovered(false);
    }
  }

  setLit(lit: boolean): void {
    this.litGlow.setVisible(lit);
  }

  override destroy(fromScene?: boolean): void {
    this.scene.tweens.killTweensOf(this.rotor);
    super.destroy(fromScene);
  }

  private setHovered(hovered: boolean): void {
    if (this.hovered === hovered) {
      return;
    }

    this.hovered = hovered;
    this.hoverGlow.setVisible(hovered);
    this.setScale(hovered ? 1.04 : 1);
  }

  private drawPlate(
    graphics: Phaser.GameObjects.Graphics,
    cellSize: number,
  ): void {
    const size = cellSize - 12;
    const half = size / 2;

    graphics.fillStyle(COLORS.BOARD_INNER, 0.88);
    graphics.fillRoundedRect(-half, -half, size, size, 10);
    graphics.lineStyle(1, this.color, 0.28);
    graphics.strokeRoundedRect(-half, -half, size, size, 10);

    graphics.lineStyle(1, this.color, 0.16);
    graphics.lineBetween(-half + 10, -half + 1, half - 10, -half + 1);
    graphics.lineBetween(-half + 10, half - 1, half - 10, half - 1);

    if (this.piece.fixed) {
      graphics.lineStyle(2, COLORS.FIXED, 0.86);
      graphics.strokeRoundedRect(half - 13, half - 12, 10, 8, 2);
      graphics.beginPath();
      graphics.arc(half - 8, half - 12, 3.5, Math.PI, 0);
      graphics.strokePath();
    }
  }

  private drawRotor(graphics: Phaser.GameObjects.Graphics): void {
    if (this.piece.kind === 'splitter') {
      const diamond = [
        new Phaser.Math.Vector2(0, -22),
        new Phaser.Math.Vector2(22, 0),
        new Phaser.Math.Vector2(0, 22),
        new Phaser.Math.Vector2(-22, 0),
      ];
      graphics.fillStyle(COLORS.SPLITTER, 0.06);
      graphics.fillPoints(diamond, true);
      graphics.lineStyle(1.2, COLORS.SPLITTER, 0.55);
      graphics.strokePoints(diamond, true);
    }

    graphics.lineStyle(7, this.color, 0.12);
    graphics.lineBetween(-17, 17, 17, -17);
    graphics.lineStyle(3, this.color, 0.95);
    graphics.lineBetween(-17, 17, 17, -17);

    graphics.fillStyle(this.coreColor, 1);
    graphics.fillCircle(-17, 17, 3);
    graphics.fillCircle(17, -17, 3);
    graphics.fillCircle(0, 0, 3.5);

    if (this.piece.kind === 'splitter') {
      graphics.lineStyle(1.2, COLORS.SPLITTER_CORE, 0.8);
      graphics.lineBetween(-9, 0, 9, 0);
    }
  }

  private drawLitGlow(): void {
    this.litGlow.clear();
    this.litGlow.fillStyle(COLORS.BEAM, 0.06);
    this.litGlow.fillRoundedRect(-29, -29, 58, 58, 13);
    this.litGlow.lineStyle(2, COLORS.BEAM, 0.55);
    this.litGlow.strokeRoundedRect(-29, -29, 58, 58, 13);
    this.litGlow.setVisible(false);
  }

  private drawHoverGlow(cellSize: number): void {
    const size = cellSize - 4;
    const half = size / 2;

    this.hoverGlow.lineStyle(2, this.color, 0.9);
    this.hoverGlow.strokeRoundedRect(-half, -half, size, size, 12);
    this.hoverGlow.fillStyle(this.color, 0.035);
    this.hoverGlow.fillRoundedRect(-half, -half, size, size, 12);
  }
}
