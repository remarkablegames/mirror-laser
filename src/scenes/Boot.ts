import Phaser from 'phaser';

import { KEY } from '../constants';

function parseLevelFromUrl(search = window.location.search): number | null {
  const params = new URLSearchParams(search);
  const raw = params.get('level');
  if (raw === null || raw === '') {
    return null;
  }
  const level = Number.parseInt(raw, 10);
  return Number.isInteger(level) && String(level) === raw ? level : null;
}

export class Boot extends Phaser.Scene {
  constructor() {
    super(KEY.SCENE.BOOT);
  }

  create() {
    const level = parseLevelFromUrl();
    this.scene.start(KEY.SCENE.GAME, { level });
  }
}
