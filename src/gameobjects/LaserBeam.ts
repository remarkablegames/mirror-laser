import Phaser from 'phaser';

import { COLORS } from '../constants';
import type { BeamSegment } from '../game/types';

export class LaserBeam extends Phaser.GameObjects.Graphics {
  constructor(scene: Phaser.Scene) {
    super(scene);
    this.setBlendMode(Phaser.BlendModes.ADD);
  }

  draw(segments: readonly BeamSegment[]): void {
    this.clear();
    this.setVisible(segments.length > 0);

    if (segments.length === 0) {
      return;
    }

    this.strokeSegments(segments, 16, COLORS.BEAM, 0.05);
    this.strokeSegments(segments, 8, COLORS.BEAM, 0.16);
    this.strokeSegments(segments, 4, COLORS.BEAM, 0.84);
    this.strokeSegments(segments, 1.5, COLORS.BEAM_CORE, 1);
  }

  private strokeSegments(
    segments: readonly BeamSegment[],
    width: number,
    color: number,
    alpha: number,
  ): void {
    this.lineStyle(width, color, alpha);

    for (const segment of segments) {
      this.lineBetween(
        segment.from.x,
        segment.from.y,
        segment.to.x,
        segment.to.y,
      );
    }
  }
}
