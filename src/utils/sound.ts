import type Phaser from 'phaser';

import { KEY } from '../constants';

type AudioKey = (typeof KEY.AUDIO)[keyof typeof KEY.AUDIO];

const HOVER_COOLDOWN_MS = 75;

let lastHoverAt = -Infinity;

export function playSound(scene: Phaser.Scene, key: AudioKey): void {
  // Audio is suspended until the first user gesture. Playing now would queue
  // every sound and fire them all at once when the context unlocks.
  if (scene.sound.locked) {
    return;
  }

  scene.sound.play(key);
}

export function playHoverSound(scene: Phaser.Scene, key: AudioKey): void {
  const now = scene.time.now;

  if (now - lastHoverAt < HOVER_COOLDOWN_MS) {
    return;
  }

  lastHoverAt = now;
  playSound(scene, key);
}
