import type Phaser from 'phaser';

const HOVER_COOLDOWN_MS = 75;

let lastHoverAt = -Infinity;

export function playSound(scene: Phaser.Scene, key: string): void {
  scene.sound.play(key);
}

export function playHoverSound(scene: Phaser.Scene, key: string): void {
  const now = scene.time.now;

  if (now - lastHoverAt < HOVER_COOLDOWN_MS) {
    return;
  }

  lastHoverAt = now;
  playSound(scene, key);
}
