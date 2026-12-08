import Phaser from 'phaser';

import { COLORS, DEPTH, GAME_HEIGHT, GAME_WIDTH } from '../constants';

export function createBackground(scene: Phaser.Scene): void {
  const background = scene.add.graphics();
  background.setDepth(DEPTH.BACKGROUND);
  background.fillStyle(COLORS.BACKGROUND, 1);
  background.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  background.fillStyle(COLORS.BACKGROUND_GLOW, 0.16);
  background.fillCircle(GAME_WIDTH / 2, 368, 405);
  background.fillStyle(COLORS.BACKGROUND_GLOW, 0.08);
  background.fillCircle(GAME_WIDTH / 2, 368, 520);

  const random = new Phaser.Math.RandomDataGenerator(['mirror-laser']);
  for (let index = 0; index < 110; index++) {
    const x = random.between(12, GAME_WIDTH - 12);
    const y = random.between(12, GAME_HEIGHT - 12);
    const radius = random.realInRange(0.4, 1.5);
    const alpha = random.realInRange(0.08, 0.45);

    background.fillStyle(COLORS.STAR, alpha);
    background.fillCircle(x, y, radius);
  }

  background.lineStyle(1, COLORS.GRID, 0.16);
  background.lineBetween(56, 90, GAME_WIDTH - 56, 90);

  const aura = scene.add.ellipse(
    GAME_WIDTH / 2,
    380,
    900,
    560,
    COLORS.MIRROR,
    0.04,
  );
  aura.setDepth(DEPTH.AMBIENT);
  aura.setBlendMode(Phaser.BlendModes.ADD);

  scene.tweens.add({
    targets: aura,
    alpha: { from: 0.025, to: 0.06 },
    scaleX: { from: 0.97, to: 1.03 },
    scaleY: { from: 0.97, to: 1.03 },
    duration: 3200,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });
}
