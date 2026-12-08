import Phaser from 'phaser';
import { render } from 'phaser-jsx';

import {
  type FailState,
  GameUi,
  type GameUiApi,
  type HudState,
  type LevelSummary,
  type WinState,
} from '../components';
import {
  COLORS,
  DEPTH,
  GAME_HEIGHT,
  GAME_WIDTH,
  KEY,
  LEVELS,
  LEVELS_COUNT,
  LEVELS_MAX,
} from '../constants';
import { type BoardState, PuzzleBoard } from '../gameobjects';
import type { Progress } from '../types';
import { loadProgress, playSound, saveProgress } from '../utils';

type OverlayKind = 'none' | 'levels' | 'win' | 'fail';

export class Game extends Phaser.Scene {
  private progress!: Progress;
  private ui!: GameUiApi;
  private board: PuzzleBoard | null = null;
  private levelIndex = 0;
  private moves = 0;
  private best: number | null = null;
  private hitTargets = 0;
  private totalTargets = 1;
  private solved = false;
  private failed = false;
  private overlay: OverlayKind = 'none';
  private winSnapshot: WinState | null = null;
  private winTimer: Phaser.Time.TimerEvent | null = null;
  private failTimer: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super(KEY.SCENE.GAME);
  }

  create({ level = 0 }) {
    this.progress = loadProgress();
    this.levelIndex = LEVELS[level] ? level : this.progress.currentLevel;

    const startingLevel = LEVELS[this.levelIndex];
    this.best = this.progress.bestMoves[startingLevel.id] ?? null;
    this.totalTargets = startingLevel.targets.length;

    this.createBackground();
    this.input.setTopOnly(true);
    this.bindKeyboard();

    const initialHud: HudState = {
      levelIndex: this.levelIndex,
      levelCount: LEVELS_COUNT,
      levelName: startingLevel.name,
      hint: startingLevel.hint,
      moves: 0,
      best: this.best,
      hitTargets: 0,
      totalTargets: this.totalTargets,
    };

    render(
      <GameUi
        initialHud={initialHud}
        initialLevels={this.buildLevelSummaries()}
        onReset={this.handleReset}
        onOpenLevels={this.handleOpenLevels}
        onCloseOverlay={this.handleCloseOverlay}
        onSelectLevel={this.handleSelectLevel}
        onNext={this.handleNext}
        onReplay={this.handleReplay}
        onReady={(api) => {
          this.ui = api;
        }}
      />,
      this,
    );

    this.loadLevel(this.levelIndex);
    this.cameras.main.fadeIn(450, 4, 7, 15);
  }

  private createBackground(): void {
    const background = this.add.graphics();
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

    const aura = this.add.ellipse(
      GAME_WIDTH / 2,
      380,
      900,
      560,
      COLORS.MIRROR,
      0.04,
    );
    aura.setDepth(DEPTH.AMBIENT);
    aura.setBlendMode(Phaser.BlendModes.ADD);

    this.tweens.add({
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

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown-R', this.handleReset);
    this.input.keyboard?.on('keydown-L', this.handleLevelsKey);
    this.input.keyboard?.on('keydown-N', this.handleNextKey);
    this.input.keyboard?.on('keydown-ESC', this.handleEscape);
  }

  private loadLevel(levelIndex: number): void {
    const level = LEVELS[levelIndex];

    this.winTimer?.remove(false);
    this.winTimer = null;
    this.failTimer?.remove(false);
    this.failTimer = null;
    this.board?.destroy(true);
    this.board = null;

    this.levelIndex = levelIndex;
    this.moves = 0;
    this.best = this.progress.bestMoves[level.id] ?? null;
    this.hitTargets = 0;
    this.totalTargets = level.targets.length;
    this.solved = false;
    this.failed = false;
    this.overlay = 'none';
    this.winSnapshot = null;

    this.progress.currentLevel = levelIndex;
    saveProgress(this.progress);

    this.ui.hideOverlay();
    this.ui.setLevels(this.buildLevelSummaries());

    this.board = new PuzzleBoard(this, level, {
      onStateChange: this.handleBoardState,
      onSolved: this.handleSolved,
      onFailed: this.handleFailed,
    });
  }

  private handleBoardState = (state: BoardState): void => {
    this.moves = state.moves;
    this.hitTargets = state.hitTargets;
    this.totalTargets = state.totalTargets;
    this.syncHud();
  };

  private handleSolved = (moves: number): void => {
    if (this.solved || this.failed) {
      return;
    }

    const level = LEVELS[this.levelIndex];

    this.solved = true;
    this.overlay = 'win';
    playSound(this, KEY.AUDIO.WIN);

    const isNewBest = this.best === null || moves < this.best;
    if (isNewBest) {
      this.best = moves;
    }

    this.progress.bestMoves[level.id] = this.best ?? moves;
    this.progress.unlockedLevel = Math.max(
      this.progress.unlockedLevel,
      Math.min(this.levelIndex + 1, LEVELS_MAX),
    );
    saveProgress(this.progress);

    this.ui.setLevels(this.buildLevelSummaries());
    this.syncHud();

    const win: WinState = {
      moves,
      best: this.best,
      isFinal: this.levelIndex === LEVELS_MAX,
      isNewBest,
    };
    this.winSnapshot = win;

    this.winTimer?.remove(false);
    this.winTimer = this.time.delayedCall(480, () => {
      this.winTimer = null;
      if (this.solved) {
        this.ui.showWin(win);
      }
    });
  };

  private handleFailed = (moves: number): void => {
    if (this.solved || this.failed) {
      return;
    }

    this.failed = true;
    this.overlay = 'fail';
    playSound(this, KEY.AUDIO.ERROR);
    this.cameras.main.shake(250, 0.006);

    const fail: FailState = { moves, best: this.best };

    this.failTimer?.remove(false);
    this.failTimer = this.time.delayedCall(520, () => {
      this.failTimer = null;
      if (this.failed && this.overlay === 'fail') {
        this.ui.showFail(fail);
      }
    });
  };

  private syncHud(): void {
    const level = LEVELS[this.levelIndex];

    this.ui.setHud({
      levelIndex: this.levelIndex,
      levelCount: LEVELS_COUNT,
      levelName: level.name,
      hint: level.hint,
      moves: this.moves,
      best: this.best,
      hitTargets: this.hitTargets,
      totalTargets: this.totalTargets,
    });
  }

  private buildLevelSummaries(): LevelSummary[] {
    return LEVELS.map((level, index) => ({
      index,
      name: level.name,
      unlocked: index <= this.progress.unlockedLevel,
      best: this.progress.bestMoves[level.id] ?? null,
    }));
  }

  private handleReset = (): void => {
    playSound(this, KEY.AUDIO.BUTTON_HOVER);

    if (this.overlay === 'fail') {
      if (this.failTimer) {
        return;
      }
      this.handleReplay();
      return;
    }

    if (this.overlay !== 'none' || this.solved) {
      return;
    }

    this.board?.reset();
  };

  private handleOpenLevels = (): void => {
    if (this.overlay === 'levels') {
      return;
    }

    if (this.overlay === 'win') {
      if (this.winTimer) {
        return;
      }
      this.overlay = 'levels';
      this.ui.setLevels(this.buildLevelSummaries());
      this.ui.showLevels();
      return;
    }

    if (this.overlay === 'fail') {
      if (this.failTimer) {
        return;
      }
      this.overlay = 'levels';
      this.ui.setLevels(this.buildLevelSummaries());
      this.ui.showLevels();
      return;
    }

    if (this.solved) {
      return;
    }

    this.overlay = 'levels';
    this.board?.setInteractiveEnabled(false);
    this.ui.setLevels(this.buildLevelSummaries());
    this.ui.showLevels();
  };

  private handleCloseOverlay = (): void => {
    if (this.overlay !== 'levels') {
      return;
    }

    if (this.failed) {
      this.overlay = 'fail';
      this.ui.showFail({ moves: this.moves, best: this.best });
      return;
    }

    if (this.solved && this.winSnapshot) {
      this.overlay = 'win';
      this.ui.showWin(this.winSnapshot);
      return;
    }

    this.overlay = 'none';
    this.ui.hideOverlay();
    this.board?.setInteractiveEnabled(true);
  };

  private handleSelectLevel = (levelIndex: number): void => {
    if (levelIndex < 0 || levelIndex >= LEVELS_COUNT) {
      return;
    }

    if (levelIndex > this.progress.unlockedLevel) {
      return;
    }

    this.loadLevel(levelIndex);
  };

  private handleNext = (): void => {
    if (this.overlay !== 'win' || this.winTimer) {
      return;
    }

    const nextIndex = this.levelIndex + 1;
    this.loadLevel(nextIndex < LEVELS_COUNT ? nextIndex : 0);
  };

  private handleReplay = (): void => {
    if (this.overlay !== 'win' && this.overlay !== 'fail') {
      return;
    }

    this.overlay = 'none';
    this.solved = false;
    this.failed = false;
    this.winSnapshot = null;
    this.winTimer?.remove(false);
    this.winTimer = null;
    this.failTimer?.remove(false);
    this.failTimer = null;

    this.ui.hideOverlay();
    this.board?.reset();
  };

  private handleLevelsKey = (): void => {
    playSound(this, KEY.AUDIO.BUTTON_HOVER);

    if (this.overlay === 'levels') {
      this.handleCloseOverlay();
      return;
    }

    this.handleOpenLevels();
  };

  private handleNextKey = (): void => {
    playSound(this, KEY.AUDIO.BUTTON_HOVER);
    this.handleNext();
  };

  private handleEscape = (): void => {
    if (this.overlay !== 'levels') {
      return;
    }

    playSound(this, KEY.AUDIO.BUTTON_HOVER);
    this.handleCloseOverlay();
  };
}
