import Phaser from 'phaser';

import { KEY } from '../constants';
import { parseLevelFromUrl } from '../utils';

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  preload() {
    Object.entries(KEY.AUDIO).forEach(([key, value]) => {
      const directory = key === 'MUSIC' ? 'music' : 'sounds';
      this.load.audio(value, [
        `${directory}/${value}.ogg`,
        `${directory}/${value}.mp3`,
      ]);
    });
  }

  create() {
    this.sound.play(KEY.AUDIO.MUSIC, { loop: true });
    this.scene.start(KEY.SCENE.GAME, { level: parseLevelFromUrl() });
  }
}
