import type Phaser from 'phaser';
import { Rectangle } from 'phaser-jsx';

interface BoxProps {
  x?: number;
  y?: number;
  width: number;
  height: number;
  fillColor: number;
  fillAlpha?: number;
  strokeWidth?: number;
  strokeColor?: number;
  strokeAlpha?: number;
  visible?: boolean;
  input?: { useHandCursor?: boolean };
  onPointerOver?: () => void;
  onPointerOut?: () => void;
  onPointerDown?: () => void;
  onReady?: (rectangle: Phaser.GameObjects.Rectangle) => void;
}

export function Box({
  x = 0,
  y = 0,
  width,
  height,
  fillColor,
  fillAlpha = 1,
  strokeWidth,
  strokeColor,
  strokeAlpha = 1,
  visible,
  input,
  onPointerOver,
  onPointerOut,
  onPointerDown,
  onReady,
}: BoxProps) {
  return (
    <Rectangle
      x={x}
      y={y}
      fillColor={fillColor}
      fillAlpha={fillAlpha}
      visible={visible ?? true}
      input={input}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onPointerDown={onPointerDown}
      ref={(rectangle) => {
        // setSize() is called because phaser-jsx assigns `width`/`height`
        // as plain properties during prop patching, which doesn't affect
        // the rendered size. setSize() additionally updates the geometry,
        // path data, display origin, and input hit area.
        rectangle.setSize(width, height);

        if (strokeWidth !== undefined && strokeColor !== undefined) {
          rectangle.setStrokeStyle(strokeWidth, strokeColor, strokeAlpha);
        }

        onReady?.(rectangle);
      }}
    />
  );
}
