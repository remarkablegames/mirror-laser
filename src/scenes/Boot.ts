import Phaser from 'phaser';

import { FONT_FAMILY, KEY } from '../constants';
import { parseLevelFromUrl } from '../utils';

export class Boot extends Phaser.Scene {
  private fonts: Promise<FontFace>[] = [];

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
      key: FONT_FAMILY.SECONDARY,
      url: 'fonts/IBMPlexMono-Regular.ttf',
      format: 'truetype',
      descriptors: { weight: '400' },
    });

    // Phaser's font loader keys fonts by family, so the bold face is loaded
    // separately and registered under the same family before the game starts.
    const monoBold = new FontFace(
      FONT_FAMILY.SECONDARY,
      `url(fonts/IBMPlexMono-Bold.ttf) format("truetype")`,
      { weight: '700' },
    );

    this.fonts.push(monoBold.load());

    Object.entries(KEY.AUDIO).forEach(([key, value]) => {
      const directory = key === 'MUSIC' ? 'music' : 'sounds';
      this.load.audio(value, [
        `${directory}/${value}.ogg`,
        `${directory}/${value}.mp3`,
      ]);
    });
  }

  async create() {
    this.sound.play(KEY.AUDIO.MUSIC, { loop: true });
    try {
      await this.loadFonts();
    } catch {
      // Keep the fallback font stack and synthetic bold if loading fails.
    }

    const level = parseLevelFromUrl();
    if (!level) {
      this.scene.start(KEY.SCENE.TITLE);
      return;
    }

    this.scene.start(KEY.SCENE.GAME, { level });
  }

  private async loadFonts() {
    const fonts = await Promise.all(this.fonts);
    fonts.forEach((font) => document.fonts.add(font));
  }
}
