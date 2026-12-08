import type Phaser from 'phaser';
import { Container, Text, useRef } from 'phaser-jsx';

import { COLORS, FONT_SECONDARY, KEY, TEXT_COLORS } from '../constants';
import { playHoverSound, playSound } from '../utils';
import { Box } from './Box';

type ButtonTone = 'primary' | 'ghost' | 'danger';

interface ButtonProps {
  children: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: ButtonTone;
  fontSize?: number;
  onClick: () => void;
}

const BUTTON_COLORS: Record<
  ButtonTone,
  {
    fill: number;
    hoverFill: number;
    stroke: number;
    hoverStroke: number;
    text: string;
  }
> = {
  primary: {
    fill: 0x0e2a3b,
    hoverFill: 0x15415a,
    stroke: COLORS.MIRROR,
    hoverStroke: COLORS.MIRROR_CORE,
    text: TEXT_COLORS.PRIMARY,
  },
  ghost: {
    fill: 0x0a1826,
    hoverFill: 0x112a40,
    stroke: COLORS.CARD_EDGE,
    hoverStroke: COLORS.MIRROR,
    text: TEXT_COLORS.MUTED,
  },
  danger: {
    fill: 0x3a1218,
    hoverFill: 0x5c1b24,
    stroke: COLORS.DANGER,
    hoverStroke: COLORS.DANGER_CORE,
    text: TEXT_COLORS.DANGER,
  },
};

export function Button({
  children,
  x,
  y,
  width,
  height,
  tone = 'ghost',
  fontSize = 12,
  onClick,
}: ButtonProps) {
  const palette = BUTTON_COLORS[tone];
  const box = useRef<Phaser.GameObjects.Rectangle | null>(null);
  const hovered = useRef(false);

  const paint = (fill: number, stroke: number): void => {
    const rectangle = box.current;
    if (!rectangle) {
      return;
    }
    rectangle.setFillStyle(fill, 1);
    rectangle.setStrokeStyle(1.2, stroke, 1);
  };

  return (
    <Container x={x} y={y}>
      <Box
        width={width}
        height={height}
        fillColor={palette.fill}
        input={{ useHandCursor: true }}
        onReady={(rectangle) => {
          box.current = rectangle;
          paint(
            hovered.current ? palette.hoverFill : palette.fill,
            hovered.current ? palette.hoverStroke : palette.stroke,
          );
        }}
        onPointerOver={() => {
          hovered.current = true;
          paint(palette.hoverFill, palette.hoverStroke);
          if (box.current) {
            playHoverSound(box.current.scene, KEY.AUDIO.BUTTON_HOVER);
          }
        }}
        onPointerOut={() => {
          hovered.current = false;
          paint(palette.fill, palette.stroke);
        }}
        onPointerDown={() => {
          if (box.current) {
            playSound(box.current.scene, KEY.AUDIO.BUTTON_CLICK);
          }
          onClick();
        }}
      />

      <Text
        x={0}
        y={0}
        originX={0.5}
        originY={0.5}
        text={children}
        style={{
          fontFamily: FONT_SECONDARY,
          fontSize,
          fontStyle: 'bold',
          color: palette.text,
        }}
      />
    </Container>
  );
}
