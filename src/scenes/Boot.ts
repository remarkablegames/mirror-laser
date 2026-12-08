import Phaser from 'phaser';

import { FONT_FAMILY, KEY } from '../constants';
import { parseLevelFromUrl } from '../utils';

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  preload() {
    this.load.font({
      key: FONT_FAMILY.PRIMARY,
      url: 'fonts/Inter-VariableFont.ttf',
      format: 'truetype',
      descriptors: { weight: '100 900' },
    });
    this.load.font({
      key: FONT_FAMILY.MONO,
      url: 'fonts/IBMPlexMono-Regular.ttf',
      format: 'truetype',
      descriptors: { weight: '400' },
    });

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
