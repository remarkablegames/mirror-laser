export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 720;

export const BOARD = {
  X: 96,
  Y: 112,
  CELL_SIZE: 64,
  COLS: 12,
  ROWS: 8,
} as const;

export const DEPTH = {
  BACKGROUND: 0,
  AMBIENT: 1,
  BOARD: 10,
  HUD: 100,
  OVERLAY: 1000,
} as const;

export const UI = {
  MARGIN: 96,
  HEADER_TOP: 22,
  HEADER_ROW_Y: 66,
  FOOTER_Y: 654,
  BUTTON_HEIGHT: 32,
  BUTTON_WIDTH: 94,
} as const;
