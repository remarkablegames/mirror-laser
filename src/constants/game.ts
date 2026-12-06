export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 720;

export const BOARD = {
  X: 96,
  Y: 112,
  CELL_SIZE: 64,
  COLS: 12,
  ROWS: 8,
} as const;

export const FONT_FAMILY =
  '"Trebuchet MS", "Segoe UI", Helvetica, Arial, sans-serif';

export const COLORS = {
  BACKGROUND: 0x04070f,
  BACKGROUND_GLOW: 0x0d3450,
  STAR: 0x7db8d8,
  BOARD: 0x07101d,
  BOARD_INNER: 0x091625,
  GRID: 0x18364e,
  BORDER: 0x2f6f8e,
  MIRROR: 0x68e3ff,
  MIRROR_CORE: 0xd7f8ff,
  SPLITTER: 0xe38cff,
  SPLITTER_CORE: 0xffe0ff,
  FIXED: 0xffc857,
  FIXED_CORE: 0xfff1c7,
  BEAM: 0xffc857,
  BEAM_CORE: 0xfff8df,
  TARGET: 0x72ffc2,
  TARGET_DIM: 0x2f8068,
  WALL: 0x17283a,
  WALL_EDGE: 0x2c4b66,
  EMITTER: 0xffd166,
  EMITTER_DIM: 0x8c6b27,
  TEXT: 0xeaf6ff,
  TEXT_MUTED: 0x809cb2,
  CARD: 0x081321,
  CARD_INNER: 0x0b1a2b,
  CARD_EDGE: 0x2b5c79,
  OVERLAY: 0x010307,
  DANGER: 0xff7a8a,
} as const;

export const TEXT_COLORS = {
  PRIMARY: '#eaf6ff',
  MUTED: '#809cb2',
  ACCENT: '#68e3ff',
  SPLITTER: '#e38cff',
  GOLD: '#ffc857',
  SUCCESS: '#72ffc2',
  WHITE: '#ffffff',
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
