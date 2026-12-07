import Phaser from 'phaser';
import { render } from 'phaser-jsx';

import {
  GameUi,
  type GameUiApi,
  type HudState,
  type LevelSummary,
  type WinState,
} from '../components';
import { COLORS, DEPTH, GAME_HEIGHT, GAME_WIDTH, KEY } from '../constants';
import { LEVELS } from '../game/levels';
import { loadProgress, type Progress, saveProgress } from '../game/progress';
import { type BoardState, PuzzleBoard } from '../gameobjects';

type OverlayKind = 'none' | 'levels' | 'win';

function clampLevelIndex(index: number): number {
  return Math.min(Math.max(index, 0), LEVELS.length - 1);
}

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
  private overlay: OverlayKind = 'none';
  private winSnapshot: WinState | null = null;
  private winTimer: Phaser.Time.TimerEvent | null = null;

  constructor() {
    super(KEY.SCENE.GAME);
  }

  create(data?: { level?: number }) {
    this.progress = loadProgress();
    const requestedIndex =
      data?.level !== undefined ? data.level - 1 : undefined;
    this.levelIndex = clampLevelIndex(
      requestedIndex ?? this.progress.currentLevel,
    );

    const startingLevel = LEVELS[this.levelIndex];
    this.best = this.progress.bestMoves[startingLevel.id] ?? null;
    this.totalTargets = startingLevel.targets.length;

    this.createBackground();
    this.input.setTopOnly(true);
    this.bindKeyboard();

    const initialHud: HudState = {
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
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
    const keyboard = this.input.keyboard;
    if (!keyboard) {
      return;
    }

    keyboard.on('keydown-R', this.handleReset);
    keyboard.on('keydown-L', this.handleLevelsKey);
    keyboard.on('keydown-N', this.handleNextKey);
    keyboard.on('keydown-ESC', this.handleEscape);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      keyboard.off('keydown-R', this.handleReset);
      keyboard.off('keydown-L', this.handleLevelsKey);
      keyboard.off('keydown-N', this.handleNextKey);
      keyboard.off('keydown-ESC', this.handleEscape);
      this.winTimer?.remove(false);
      this.winTimer = null;
    });
  }

  private loadLevel(index: number): void {
    const safeIndex = clampLevelIndex(index);
    const level = LEVELS[safeIndex];

    this.winTimer?.remove(false);
    this.winTimer = null;
    this.board?.destroy(true);
    this.board = null;

    this.levelIndex = safeIndex;
    this.moves = 0;
    this.best = this.progress.bestMoves[level.id] ?? null;
    this.hitTargets = 0;
    this.totalTargets = level.targets.length;
    this.solved = false;
    this.overlay = 'none';
    this.winSnapshot = null;

    this.progress.currentLevel = safeIndex;
    saveProgress(this.progress);

    this.ui.hideOverlay();
    this.ui.setLevels(this.buildLevelSummaries());

    this.board = new PuzzleBoard(this, level, {
      onStateChange: this.handleBoardState,
      onSolved: this.handleSolved,
    });
  }

  private handleBoardState = (state: BoardState): void => {
    this.moves = state.moves;
    this.hitTargets = state.hitTargets;
    this.totalTargets = state.totalTargets;
    this.syncHud();
  };

  private handleSolved = (moves: number): void => {
    if (this.solved) {
      return;
    }

    const level = LEVELS[this.levelIndex];

    this.solved = true;
    this.overlay = 'win';

    const isNewBest = this.best === null || moves < this.best;
    if (isNewBest) {
      this.best = moves;
    }

    this.progress.bestMoves[level.id] = this.best ?? moves;
    this.progress.unlockedLevel = Math.max(
      this.progress.unlockedLevel,
      Math.min(this.levelIndex + 1, LEVELS.length - 1),
    );
    saveProgress(this.progress);

    this.ui.setLevels(this.buildLevelSummaries());
    this.syncHud();

    const win: WinState = {
      moves,
      best: this.best,
      isFinal: this.levelIndex === LEVELS.length - 1,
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

  private syncHud(): void {
    const level = LEVELS[this.levelIndex];

    this.ui.setHud({
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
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

    if (this.solved && this.winSnapshot) {
      this.overlay = 'win';
      this.ui.showWin(this.winSnapshot);
      return;
    }

    this.overlay = 'none';
    this.ui.hideOverlay();
    this.board?.setInteractiveEnabled(true);
  };

  private handleSelectLevel = (index: number): void => {
    if (index < 0 || index >= LEVELS.length) {
      return;
    }
    if (index > this.progress.unlockedLevel) {
      return;
    }

    this.loadLevel(index);
  };

  private handleNext = (): void => {
    if (this.overlay !== 'win' || this.winTimer) {
      return;
    }

    const nextIndex = this.levelIndex + 1;
    this.loadLevel(nextIndex < LEVELS.length ? nextIndex : 0);
  };

  private handleReplay = (): void => {
    if (this.overlay !== 'win') {
      return;
    }

    this.overlay = 'none';
    this.solved = false;
    this.winSnapshot = null;
    this.winTimer?.remove(false);
    this.winTimer = null;

    this.ui.hideOverlay();
    this.board?.reset();
  };

  private handleLevelsKey = (): void => {
    if (this.overlay === 'levels') {
      this.handleCloseOverlay();
      return;
    }
    this.handleOpenLevels();
  };

  private handleNextKey = (): void => {
    this.handleNext();
  };

  private handleEscape = (): void => {
    if (this.overlay === 'levels') {
      this.handleCloseOverlay();
    }
  };
}
