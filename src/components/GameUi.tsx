import type Phaser from 'phaser';
import { Container, Fragment, Text, useRef, useState } from 'phaser-jsx';

import {
  COLORS,
  DEPTH,
  FONT_PRIMARY,
  FONT_SECONDARY,
  GAME_HEIGHT,
  GAME_WIDTH,
  KEY,
  TEXT_COLORS,
  UI,
} from '../constants';
import { formatNumber, playHoverSound, playSound } from '../utils';
import { Box } from './Box';
import { Button } from './Button';

export interface HudState {
  levelIndex: number;
  levelCount: number;
  levelName: string;
  hint: string;
  moves: number;
  best: number | null;
  hitTargets: number;
  totalTargets: number;
}

export interface LevelSummary {
  index: number;
  name: string;
  unlocked: boolean;
  best: number | null;
}

export interface WinState {
  moves: number;
  best: number | null;
  isFinal: boolean;
  isNewBest: boolean;
}

export interface FailState {
  moves: number;
  best: number | null;
}

export interface GameUiApi {
  setHud: (hud: HudState) => void;
  setLevels: (levels: LevelSummary[]) => void;
  showLevels: () => void;
  showWin: (win: WinState) => void;
  showFail: (fail: FailState) => void;
  hideOverlay: () => void;
}

export interface GameUiProps {
  initialHud: HudState;
  initialLevels: LevelSummary[];
  onReset: () => void;
  onOpenLevels: () => void;
  onCloseOverlay: () => void;
  onSelectLevel: (index: number) => void;
  onNext: () => void;
  onReplay: () => void;
  onReady: (api: GameUiApi) => void;
}

type OverlayState =
  | { kind: 'none' }
  | { kind: 'levels' }
  | { kind: 'win'; win: WinState }
  | { kind: 'fail'; fail: FailState };

interface LevelCardProps extends LevelSummary {
  current: boolean;
  onSelect: (index: number) => void;
}

interface WinPanelProps {
  win: WinState;
  visible: boolean;
  onNext: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
}

interface FailPanelProps {
  fail: FailState;
  visible: boolean;
  onRetry: () => void;
  onOpenLevels: () => void;
}

interface LevelsPanelProps {
  levels: LevelSummary[];
  current: number;
  visible: boolean;
  onClose: () => void;
  onSelect: (index: number) => void;
}

const EMPTY_WIN: WinState = {
  moves: 0,
  best: null,
  isFinal: false,
  isNewBest: false,
};

const EMPTY_FAIL: FailState = {
  moves: 0,
  best: null,
};

function Hud({
  hud,
  onReset,
  onOpenLevels,
}: {
  hud: HudState;
  onReset: () => void;
  onOpenLevels: () => void;
}) {
  const moveText = formatNumber(hud.moves);
  const bestText = formatNumber(hud.best);
  const levelText = `LEVEL ${String(hud.levelIndex + 1).padStart(2, '0')} / ${String(
    hud.levelCount,
  ).padStart(2, '0')}`;

  return (
    <Container depth={DEPTH.HUD}>
      <Box
        x={UI.MARGIN - 14}
        y={35}
        width={4}
        height={34}
        fillColor={COLORS.MIRROR}
        fillAlpha={0.9}
      />

      <Text
        x={UI.MARGIN}
        y={17}
        text="MIRROR LASER"
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 28,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
          shadow: {
            offsetX: 0,
            offsetY: 0,
            color: TEXT_COLORS.ACCENT,
            blur: 10,
            stroke: true,
            fill: true,
          },
        }}
      />

      <Text
        x={UI.MARGIN}
        y={54}
        text={levelText}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.ACCENT,
        }}
      />

      <Text
        x={UI.MARGIN + 116}
        y={53}
        text={hud.levelName.toUpperCase()}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 14,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
        }}
      />

      <Text
        x={GAME_WIDTH - UI.MARGIN}
        y={UI.HEADER_ROW_Y}
        originX={1}
        originY={0.5}
        text={`CORES ${String(hud.hitTargets)}/${String(
          hud.totalTargets,
        )}    MOVES ${moveText}    BEST ${bestText}`}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Button
        x={GAME_WIDTH - UI.MARGIN - UI.BUTTON_WIDTH / 2}
        y={32}
        width={UI.BUTTON_WIDTH}
        height={UI.BUTTON_HEIGHT}
        onClick={onReset}
      >
        RESET
      </Button>

      <Button
        x={GAME_WIDTH - UI.MARGIN - UI.BUTTON_WIDTH * 1.5 - 10}
        y={32}
        width={UI.BUTTON_WIDTH}
        height={UI.BUTTON_HEIGHT}
        onClick={onOpenLevels}
      >
        LEVELS
      </Button>

      <Text
        x={UI.MARGIN}
        y={UI.FOOTER_Y}
        text={hud.hint}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 14,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={GAME_WIDTH - UI.MARGIN}
        y={UI.FOOTER_Y + 1}
        originX={1}
        originY={0}
        text="R  RESET     L  LEVELS"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Box
        x={GAME_WIDTH / 2}
        y={UI.FOOTER_Y - 12}
        width={GAME_WIDTH - UI.MARGIN * 2}
        height={1}
        fillColor={COLORS.GRID}
        fillAlpha={0.75}
      />
    </Container>
  );
}

function LevelCard({
  index,
  name,
  unlocked,
  best,
  current,
  onSelect,
}: LevelCardProps) {
  const width = 280;
  const height = 56;
  const accent = current ? COLORS.MIRROR : COLORS.CARD_EDGE;
  const fill = unlocked ? COLORS.CARD_INNER : COLORS.BOARD;
  const textColor = unlocked ? TEXT_COLORS.PRIMARY : TEXT_COLORS.MUTED;
  const nameColor = current ? TEXT_COLORS.ACCENT : textColor;
  const fillAlpha = unlocked ? 0.94 : 0.62;
  const box = useRef<Phaser.GameObjects.Rectangle | null>(null);
  const hovered = useRef(false);

  const paint = (
    fillColor: number,
    nextFillAlpha: number,
    strokeWidth: number,
    strokeColor: number,
    strokeAlpha: number,
  ): void => {
    const rectangle = box.current;
    if (!rectangle) {
      return;
    }

    rectangle.setFillStyle(fillColor, nextFillAlpha);
    rectangle.setStrokeStyle(strokeWidth, strokeColor, strokeAlpha);
  };

  const paintBase = (): void => {
    paint(fill, fillAlpha, current ? 1.6 : 1, accent, unlocked ? 0.9 : 0.35);
  };

  const paintHover = (): void => {
    paint(COLORS.CARD_INNER, 1, 1.6, COLORS.MIRROR, 1);
  };

  return (
    <Container x={0} y={0}>
      <Box
        width={width}
        height={height}
        fillColor={fill}
        fillAlpha={fillAlpha}
        input={unlocked ? { useHandCursor: true } : undefined}
        onReady={(rectangle) => {
          box.current = rectangle;
          if (hovered.current && unlocked) {
            paintHover();
          } else {
            paintBase();
          }
        }}
        onPointerOver={
          unlocked
            ? () => {
                hovered.current = true;
                paintHover();
                if (box.current) {
                  playHoverSound(box.current.scene, KEY.AUDIO.BUTTON_HOVER);
                }
              }
            : undefined
        }
        onPointerOut={
          unlocked
            ? () => {
                hovered.current = false;
                paintBase();
              }
            : undefined
        }
        onPointerDown={
          unlocked
            ? () => {
                if (box.current) {
                  playSound(box.current.scene, KEY.AUDIO.BUTTON_CLICK);
                }
                onSelect(index);
              }
            : undefined
        }
      />

      <Box
        x={-width / 2 + 5}
        y={0}
        width={3}
        height={height - 16}
        fillColor={COLORS.MIRROR}
        fillAlpha={0.9}
        visible={current}
      />

      <Text
        x={-width / 2 + 18}
        y={0}
        originX={0}
        originY={0.5}
        text={String(index + 1).padStart(2, '0')}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 20,
          fontStyle: 'bold',
          color: unlocked ? TEXT_COLORS.ACCENT : TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={-width / 2 + 55}
        y={-9}
        originX={0}
        originY={0.5}
        text={name.toUpperCase()}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 14,
          fontStyle: 'bold',
          color: nameColor,
        }}
      />

      <Text
        x={-width / 2 + 55}
        y={11}
        originX={0}
        originY={0.5}
        text={
          unlocked
            ? best === null
              ? 'NOT CLEARED'
              : `BEST ${String(best).padStart(2, '0')} MOVES`
            : 'LOCKED'
        }
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color:
            unlocked && best !== null ? TEXT_COLORS.SUCCESS : TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={width / 2 - 16}
        y={0}
        originX={1}
        originY={0.5}
        text="CURRENT"
        visible={current}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          fontStyle: 'bold',
          color: TEXT_COLORS.ACCENT,
        }}
      />
    </Container>
  );
}

function LevelsPanel({
  levels,
  current,
  visible,
  onClose,
  onSelect,
}: LevelsPanelProps) {
  const columns = [-150, 150];
  const rows = [-120, -54, 12, 78, 144];
  const allUnlocked =
    levels.length > 0 && levels.every((level) => level.unlocked);

  return (
    <Container visible={visible}>
      <Box
        width={676}
        height={486}
        fillColor={COLORS.BORDER}
        fillAlpha={0.045}
      />

      <Box
        width={660}
        height={470}
        fillColor={COLORS.CARD}
        fillAlpha={1}
        strokeWidth={1.4}
        strokeColor={COLORS.CARD_EDGE}
      />

      <Box
        y={-234}
        width={660}
        height={2}
        fillColor={COLORS.MIRROR}
        fillAlpha={0.72}
      />

      <Text
        x={-298}
        y={-198}
        originX={0}
        originY={0.5}
        text="SELECT LEVEL"
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 28,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
          shadow: {
            offsetX: 0,
            offsetY: 0,
            color: TEXT_COLORS.ACCENT,
            blur: 8,
            stroke: true,
            fill: true,
          },
        }}
      />

      <Text
        x={-298}
        y={-170}
        originX={0}
        originY={0.5}
        text="CHOOSE A ROUTE"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 14,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Button x={278} y={-197} width={76} height={28} onClick={onClose}>
        CLOSE
      </Button>

      {levels.map((level, mapIndex) => {
        const column = mapIndex % 2;
        const row = Math.floor(mapIndex / 2);

        return (
          <Container
            x={columns[column] ?? 0}
            y={rows[row] ?? 0}
            visible={row < rows.length}
          >
            <LevelCard
              {...level}
              current={level.index === current}
              onSelect={onSelect}
            />
          </Container>
        );
      })}

      <Text
        x={0}
        y={204}
        originX={0.5}
        originY={0.5}
        text={
          allUnlocked
            ? 'ALL ROUTES UNLOCKED'
            : 'SOLVE LEVELS TO UNLOCK MORE ROUTES'
        }
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 14,
          color: allUnlocked ? TEXT_COLORS.SUCCESS : TEXT_COLORS.MUTED,
        }}
      />
    </Container>
  );
}

function WinPanel({
  win,
  visible,
  onNext,
  onReplay,
  onOpenLevels,
}: WinPanelProps) {
  const title = win.isFinal ? 'ALL SYSTEMS CLEAR' : 'LEVEL CLEAR';
  const nextLabel = win.isFinal ? 'PLAY AGAIN' : 'NEXT LEVEL';

  return (
    <Container visible={visible}>
      <Box
        width={576}
        height={376}
        fillColor={COLORS.TARGET}
        fillAlpha={0.035}
      />

      <Box
        width={560}
        height={360}
        fillColor={COLORS.CARD}
        fillAlpha={1}
        strokeWidth={1.4}
        strokeColor={COLORS.TARGET}
        strokeAlpha={0.55}
      />

      <Box
        y={-179}
        width={560}
        height={2}
        fillColor={COLORS.TARGET}
        fillAlpha={0.75}
      />

      <Text
        x={0}
        y={-134}
        originX={0.5}
        originY={0.5}
        text={title}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: win.isFinal ? 26 : 32,
          fontStyle: 'bold',
          color: TEXT_COLORS.SUCCESS,
          shadow: {
            offsetX: 0,
            offsetY: 0,
            color: TEXT_COLORS.SUCCESS,
            blur: 12,
            stroke: true,
            fill: true,
          },
        }}
      />

      <Text
        x={0}
        y={-101}
        originX={0.5}
        originY={0.5}
        text={win.isFinal ? 'ALL CORES CHARGED' : 'BEAM LOCKED · CORE CHARGED'}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={-92}
        y={-36}
        originX={0.5}
        originY={0.5}
        text={String(win.moves)}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 44,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
        }}
      />

      <Text
        x={-92}
        y={3}
        originX={0.5}
        originY={0.5}
        text="MOVES"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={92}
        y={-36}
        originX={0.5}
        originY={0.5}
        text={formatNumber(win.best)}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 44,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
        }}
      />

      <Text
        x={92}
        y={3}
        originX={0.5}
        originY={0.5}
        text="BEST"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={0}
        y={39}
        originX={0.5}
        originY={0.5}
        text={win.isNewBest ? 'NEW BEST ROUTE' : 'ROUTE COMPLETE'}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 14,
          fontStyle: 'bold',
          color: win.isNewBest ? TEXT_COLORS.GOLD : TEXT_COLORS.SUCCESS,
        }}
      />

      <Button
        x={-172}
        y={117}
        width={152}
        height={40}
        tone="primary"
        fontSize={12}
        onClick={onNext}
      >
        {nextLabel}
      </Button>

      <Button x={0} y={117} width={152} height={40} onClick={onReplay}>
        REPLAY
      </Button>

      <Button x={172} y={117} width={152} height={40} onClick={onOpenLevels}>
        LEVELS
      </Button>
    </Container>
  );
}

function FailPanel({ fail, visible, onRetry, onOpenLevels }: FailPanelProps) {
  return (
    <Container visible={visible}>
      <Box
        width={576}
        height={340}
        fillColor={COLORS.DANGER}
        fillAlpha={0.035}
      />

      <Box
        width={560}
        height={324}
        fillColor={COLORS.CARD}
        fillAlpha={1}
        strokeWidth={1.4}
        strokeColor={COLORS.DANGER}
        strokeAlpha={0.55}
      />

      <Box
        y={-161}
        width={560}
        height={2}
        fillColor={COLORS.DANGER}
        fillAlpha={0.75}
      />

      <Text
        x={0}
        y={-116}
        originX={0.5}
        originY={0.5}
        text="ROUTE FAILED"
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 30,
          fontStyle: 'bold',
          color: TEXT_COLORS.DANGER,
          shadow: {
            offsetX: 0,
            offsetY: 0,
            color: TEXT_COLORS.DANGER,
            blur: 12,
            stroke: true,
            fill: true,
          },
        }}
      />

      <Text
        x={0}
        y={-83}
        originX={0.5}
        originY={0.5}
        text="HAZARD STRIKE · BEAM LOST"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={-92}
        y={-20}
        originX={0.5}
        originY={0.5}
        text={String(fail.moves)}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 44,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
        }}
      />

      <Text
        x={-92}
        y={19}
        originX={0.5}
        originY={0.5}
        text="MOVES"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={92}
        y={-20}
        originX={0.5}
        originY={0.5}
        text={formatNumber(fail.best)}
        style={{
          fontFamily: FONT_PRIMARY,
          fontSize: 44,
          fontStyle: 'bold',
          color: TEXT_COLORS.PRIMARY,
        }}
      />

      <Text
        x={92}
        y={19}
        originX={0.5}
        originY={0.5}
        text="BEST"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 12,
          color: TEXT_COLORS.MUTED,
        }}
      />

      <Text
        x={0}
        y={55}
        originX={0.5}
        originY={0.5}
        text="ROUTE ABORTED"
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 14,
          fontStyle: 'bold',
          color: TEXT_COLORS.DANGER,
        }}
      />

      <Button
        x={-85}
        y={111}
        width={152}
        height={40}
        tone="danger"
        fontSize={12}
        onClick={onRetry}
      >
        RETRY
      </Button>

      <Button x={85} y={111} width={152} height={40} onClick={onOpenLevels}>
        LEVELS
      </Button>
    </Container>
  );
}

export function GameUi({
  initialHud,
  initialLevels,
  onReset,
  onOpenLevels,
  onCloseOverlay,
  onSelectLevel,
  onNext,
  onReplay,
  onReady,
}: GameUiProps) {
  const [hud, setHud] = useState(initialHud);
  const [levels, setLevels] = useState(initialLevels);
  const [overlay, setOverlay] = useState<OverlayState>({ kind: 'none' });

  onReady({
    setHud,
    setLevels,
    showLevels: () => {
      setOverlay({ kind: 'levels' });
    },
    showWin: (win) => {
      setOverlay({ kind: 'win', win });
    },
    showFail: (fail) => {
      setOverlay({ kind: 'fail', fail });
    },
    hideOverlay: () => {
      setOverlay({ kind: 'none' });
    },
  });

  const win = overlay.kind === 'win' ? overlay.win : EMPTY_WIN;
  const fail = overlay.kind === 'fail' ? overlay.fail : EMPTY_FAIL;

  return (
    <Fragment>
      <Hud hud={hud} onReset={onReset} onOpenLevels={onOpenLevels} />

      <Container depth={DEPTH.OVERLAY} visible={overlay.kind !== 'none'}>
        <Box
          x={GAME_WIDTH / 2}
          y={GAME_HEIGHT / 2}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          fillColor={COLORS.OVERLAY}
          fillAlpha={0.82}
          onPointerDown={() => undefined}
        />

        <Container x={GAME_WIDTH / 2} y={GAME_HEIGHT / 2}>
          <LevelsPanel
            levels={levels}
            current={hud.levelIndex}
            visible={overlay.kind === 'levels'}
            onClose={onCloseOverlay}
            onSelect={onSelectLevel}
          />

          <WinPanel
            win={win}
            visible={overlay.kind === 'win'}
            onNext={onNext}
            onReplay={onReplay}
            onOpenLevels={onOpenLevels}
          />

          <FailPanel
            fail={fail}
            visible={overlay.kind === 'fail'}
            onRetry={onReplay}
            onOpenLevels={onOpenLevels}
          />
        </Container>
      </Container>
    </Fragment>
  );
}
