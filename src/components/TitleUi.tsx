import { Container, Text } from 'phaser-jsx';

import {
  COLORS,
  DEPTH,
  FONT_PRIMARY,
  FONT_SECONDARY,
  GAME_HEIGHT,
  GAME_WIDTH,
  HAS_TOUCHSCREEN,
  TEXT_COLORS,
  UI,
} from '../constants';
import { Box } from './Box';
import { Button } from './Button';

export interface TitleUiProps {
  hasProgress: boolean;
  levelIndex: number;
  levelCount: number;
  levelName: string;
  onPlay: () => void;
}

export function TitleUi({
  hasProgress,
  levelIndex,
  levelCount,
  levelName,
  onPlay,
}: TitleUiProps) {
  const levelText = `LEVEL ${String(levelIndex + 1).padStart(2, '0')} / ${String(
    levelCount,
  ).padStart(2, '0')}`;

  return (
    <Container depth={DEPTH.HUD}>
      <Container x={GAME_WIDTH / 2} y={GAME_HEIGHT / 2}>
        <Text
          x={0}
          y={-220}
          originX={0.5}
          originY={0.5}
          text="A PUZZLE OF LIGHT"
          style={{
            fontFamily: FONT_SECONDARY,
            fontSize: 14,
            color: TEXT_COLORS.ACCENT,
          }}
        />

        <Text
          x={0}
          y={-140}
          originX={0.5}
          originY={0.5}
          text="MIRROR LASER"
          style={{
            fontFamily: FONT_PRIMARY,
            fontSize: 64,
            fontStyle: 'bold',
            color: TEXT_COLORS.PRIMARY,
            shadow: {
              offsetX: 0,
              offsetY: 0,
              color: TEXT_COLORS.ACCENT,
              blur: 18,
              stroke: true,
              fill: true,
            },
          }}
        />

        <Box
          x={0}
          y={-72}
          width={540}
          height={8}
          fillColor={COLORS.MIRROR}
          fillAlpha={0.08}
        />

        <Box
          x={0}
          y={-72}
          width={540}
          height={1}
          fillColor={COLORS.MIRROR}
          fillAlpha={0.85}
        />

        <Box
          x={-270}
          y={-72}
          width={5}
          height={5}
          fillColor={COLORS.MIRROR_CORE}
          fillAlpha={0.9}
        />

        <Box
          x={270}
          y={-72}
          width={5}
          height={5}
          fillColor={COLORS.MIRROR_CORE}
          fillAlpha={0.9}
        />

        <Text
          x={0}
          y={-40}
          originX={0.5}
          originY={0.5}
          text="ROTATE MIRRORS · GUIDE THE BEAM · CHARGE EVERY CORE"
          style={{
            fontFamily: FONT_SECONDARY,
            fontSize: 12,
            color: TEXT_COLORS.PRIMARY,
          }}
        />

        <Button
          x={0}
          y={24}
          width={220}
          height={50}
          tone="primary"
          fontSize={14}
          onClick={onPlay}
        >
          {hasProgress ? 'CONTINUE' : 'PLAY'}
        </Button>

        <Text
          x={0}
          y={82}
          originX={0.5}
          originY={0.5}
          text={`${levelText} · ${levelName.toUpperCase()}`}
          style={{
            fontFamily: FONT_SECONDARY,
            fontSize: 16,
            color: TEXT_COLORS.GOLD,
          }}
        />

        <Text
          x={0}
          y={112}
          originX={0.5}
          originY={0.5}
          text="PRESS ENTER OR SPACE"
          style={{
            fontFamily: FONT_SECONDARY,
            fontSize: 14,
            color: TEXT_COLORS.ACCENT,
          }}
        />
      </Container>

      <Box
        x={GAME_WIDTH / 2}
        y={UI.FOOTER_Y - 12}
        width={GAME_WIDTH - UI.MARGIN * 2}
        height={1}
        fillColor={COLORS.GRID}
        fillAlpha={0.75}
      />

      <Text
        x={GAME_WIDTH / 2}
        y={UI.FOOTER_Y}
        originX={0.5}
        originY={0}
        text={[
          `${HAS_TOUCHSCREEN ? 'TAP' : 'CLICK'} TO ROTATE`,
          'R  RESET',
          'L  LEVELS',
        ].join('     ·     ')}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize: 14,
          color: TEXT_COLORS.MUTED,
        }}
      />
    </Container>
  );
}
