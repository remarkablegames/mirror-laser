import Phaser from 'phaser';

import { KEY } from '../constants';
import { parseLevelFromUrl } from '../utils';

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  preload() {
    this.load.audio(KEY.AUDIO.MUSIC, [
      `music/${KEY.AUDIO.MUSIC}.ogg`,
      `music/${KEY.AUDIO.MUSIC}.mp3`,
    ]);
  }

  create() {
    this.sound.play(KEY.AUDIO.MUSIC, { loop: true });
    this.scene.start(KEY.SCENE.GAME, { level: parseLevelFromUrl() });
  }
}
