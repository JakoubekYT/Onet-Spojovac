export type ThemeId = 'animals' | 'minions' | 'capybara';

export type GravityMode =
  | 'STATIC'
  | 'DOWN'
  | 'UP'
  | 'LEFT'
  | 'RIGHT'
  | 'SPLIT_VERTICAL'
  | 'PULL_CENTER_V'
  | 'PULL_CENTER_H';

export type BoardShape =
  | 'FULL'
  | 'HEART'
  | 'DIAMOND'
  | 'HOURGLASS'
  | 'ISLANDS'
  | 'CROSS'
  | 'FRAME'
  | 'CHECKER'
  | 'BUTTERFLY'
  | 'TOWERS'
  | 'BRIDGE'
  | 'CROWN'
  | 'SPIRAL_S'
  | 'PYRAMID'
  | 'BOWTIE'
  | 'CASTLE'
  | 'STAIRS'
  | 'RINGS';

export type GameStatus = 'title' | 'playing' | 'paused' | 'level_clear' | 'game_over';

export interface TileCell {
  uid: string;
  type: number;
}

/**
 * Internal 2D grid always has dimensions (rows + 2) x (cols + 2)
 * where row 0, row rows+1, col 0, col cols+1 are empty padding (null).
 */
export type Grid = (TileCell | null)[][];

export interface Point {
  r: number;
  c: number;
}

export interface AvailablePair {
  a: Point;
  b: Point;
  path: Point[];
}

export interface LevelConfig {
  level: number;
  cols: number;
  rows: number;
  tileVariety: number;
  timeLimit: number;
  gravity: GravityMode;
  gravityLabel: string;
  gravityShort: string;
  shape: BoardShape;
  shapeLabel: string;
  isMilestone: boolean;
}

export interface RunSnapshot {
  level: number;
  score: number;
  bestScore: number;
  maxCombo: number;
  pairsCleared: number;
  timeRemaining: number;
  timeBonus: number;
  starsEarned: number;
  coinsEarned: number;
  chestUnlocked: boolean;
  outcome: 'level_clear' | 'game_over';
}

export interface ChestReward {
  coins: number;
  hints: number;
  shuffles: number;
  freezes: number;
}

export interface DailyReward {
  day: number;
  coins: number;
  hints: number;
  shuffles: number;
  freezes: number;
}
