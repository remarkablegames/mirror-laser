import Phaser from 'phaser';
import { render } from 'phaser-jsx';

import { TitleUi } from '../components';
import { KEY, LEVELS, LEVELS_COUNT } from '../constants';
import { createBackground, loadProgress, playSound } from '../utils';

export class Title extends Phaser.Scene {
  private started = false;
  private levelIndex = 0;

  constructor() {
    super(KEY.SCENE.TITLE);
  }

  create() {
    createBackground(this);
    this.cameras.main.fadeIn(450, 4, 7, 15);

    const progress = loadProgress();
    this.levelIndex = progress.currentLevel;
    const level = LEVELS[this.levelIndex];

    render(
      <TitleUi
        hasProgress={progress.unlockedLevel > 0}
        levelIndex={this.levelIndex}
        levelCount={LEVELS_COUNT}
        levelName={level.name}
        onPlay={this.startGame}
      />,
      this,
    );

    this.input.keyboard?.on('keydown-ENTER', this.startGame);
    this.input.keyboard?.on('keydown-SPACE', this.startGame);
  }

  private startGame = (): void => {
    if (this.started) {
      return;
    }

    this.started = true;
    this.scene.start(KEY.SCENE.GAME, { level: this.levelIndex });
    playSound(this, KEY.AUDIO.MIRROR_ROTATE);
  };
}
