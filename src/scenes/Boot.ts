import Phaser from 'phaser';

import { KEY } from '../constants';
import { parseLevelFromUrl } from '../utils';

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  create() {
    this.scene.start(KEY.SCENE.GAME, { level: parseLevelFromUrl() });
  }
}
