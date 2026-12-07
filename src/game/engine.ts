import type {
  AvailablePair,
  BoardShape,
  ChestReward,
  GravityMode,
  Grid,
  LevelConfig,
  Point,
  TileCell,
} from './types';

export const TOTAL_LEVELS = 100;
export const TILES_PER_THEME = 24;
export const COMBO_WINDOW_MS = 2500;
export const MATCH_TIME_BONUS_SEC = 2;
export const BASE_MATCH_SCORE = 100;
export const STARS_PER_CHEST = 9;

export const GRAVITY_CYCLE: readonly GravityMode[] = [
  'STATIC',
  'DOWN',
  'UP',
  'LEFT',
  'RIGHT',
  'SPLIT_VERTICAL',
  'PULL_CENTER_V',
  'PULL_CENTER_H',
] as const;

export const GRAVITY_META: Record<GravityMode, { label: string; short: string }> = {
  STATIC: { label: 'Statický', short: 'Statický' },
  DOWN: { label: 'Gravitace dolů', short: 'Dolů' },
  UP: { label: 'Gravitace nahoru', short: 'Nahoru' },
  LEFT: { label: 'Posun doleva', short: 'Doleva' },
  RIGHT: { label: 'Posun doprava', short: 'Doprava' },
  SPLIT_VERTICAL: { label: 'Rozdělení od středu', short: 'Rozdělení' },
  PULL_CENTER_V: { label: 'Stahování vertikálně', short: 'Ke středu V' },
  PULL_CENTER_H: { label: 'Stahování horizontálně', short: 'Ke středu H' },
};

export const SHAPE_META: Record<BoardShape, { label: string }> = {
  FULL: { label: 'Klasická deska' },
  DIAMOND: { label: 'Diamant' },
  FRAME: { label: 'Okno' },
  HOURGLASS: { label: 'Přesýpací hodiny' },
  PILLARS: { label: 'Dva sloupy' },
  CROSS: { label: 'Kříž' },
  HEART: { label: 'Srdce' },
  GATE: { label: 'Brána' },
  WINGS: { label: 'Křídla' },
  STAIRS: { label: 'Schody' },
};

const SHAPE_ROTATION: readonly BoardShape[] = [
  'FULL',
  'FULL',
  'DIAMOND',
  'FRAME',
  'HOURGLASS',
  'PILLARS',
  'CROSS',
  'HEART',
  'GATE',
  'WINGS',
  'STAIRS',
];

/**
 * Generates deterministic playable coordinate list for a given (rows, cols, shape).
 * Guarantees an EVEN number of active playable cells >= 16.
 */
export function getShapePlayableCoords(rows: number, cols: number, shape: BoardShape): Point[] {
  const coords: Point[] = [];
  const midR = (rows + 1) / 2;
  const midC = (cols + 1) / 2;

  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      let include = true;
      const nr = (r - midR) / (rows / 2); // -1..1
      const nc = (c - midC) / (cols / 2); // -1..1

      switch (shape) {
        case 'FULL':
          include = true;
          break;
        case 'DIAMOND':
          // Cut the 4 outer corners cleanly
          include = Math.abs(nr) + Math.abs(nc) <= 1.48;
          break;
        case 'FRAME':
          // Hollow center window
          include = !(Math.abs(nr) < 0.36 && Math.abs(nc) < 0.42);
          break;
        case 'HOURGLASS':
          // Pinched waist on left & right middle
          include = !(Math.abs(nr) < 0.35 && Math.abs(nc) > 0.58);
          break;
        case 'PILLARS':
          // Vertical open corridor down the middle
          include = Math.abs(nc) > 0.16;
          break;
        case 'CROSS':
          // Open 4 corner cutouts forming a thick plus
          include = !(Math.abs(nr) > 0.55 && Math.abs(nc) > 0.55);
          break;
        case 'HEART': {
          // Cut bottom corners + top-center dip
          const bottomCut = r >= rows - 1 && (c === 1 || c === cols);
          const bottomTipCut = r === rows && (c === 2 || c === cols - 1);
          const topDip = r === 1 && Math.abs(nc) < 0.25;
          const topCorners = r === 1 && (c === 1 || c === cols);
          include = !(bottomCut || bottomTipCut || topDip || topCorners);
          break;
        }
        case 'GATE':
          // Open archway at the bottom center
          include = !(r >= rows - 2 && Math.abs(nc) < 0.42);
          break;
        case 'WINGS':
          // Diagonal notch at top-middle & bottom-middle
          include = !((r === 1 || r === rows) && Math.abs(nc) < 0.45);
          break;
        case 'STAIRS':
          // Symmetric terraced corners
          include = !((r <= 2 && c >= cols - 1) || (r >= rows - 1 && c <= 2));
          break;
      }

      if (include) {
        coords.push({ r, c });
      }
    }
  }

  // Ensure an EVEN number of cells so every tile can always form pairs
  if (coords.length % 2 !== 0) {
    // Drop the last cell closest to the center or border to keep symmetry clean
    coords.pop();
  }

  return coords;
}

/**
 * Returns level configuration for all 100 campaign levels.
 * Scales grid size, board shape, tile variety (up to 24), gravity mode, and time budget.
 */
export function getLevelConfig(level: number): LevelConfig {
  const safeLevel = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(level)));
  const isMilestone = safeLevel % 10 === 0;

  // Grid progression across 100 levels (always portrait-friendly)
  let cols = 6;
  let rows = 8;
  if (safeLevel <= 4) {
    cols = 6;
    rows = 8;
  } else if (safeLevel <= 15) {
    cols = 6;
    rows = 10;
  } else if (safeLevel <= 40) {
    cols = 7;
    rows = 10;
  } else {
    cols = 8;
    rows = 10;
  }

  // Shape assignment: Lvl 1-2 classic full, then rich rotating shapes every level
  let shape: BoardShape = 'FULL';
  if (safeLevel === 1 || safeLevel === 2) {
    shape = 'FULL';
  } else if (isMilestone) {
    shape = safeLevel % 20 === 0 ? 'HEART' : 'DIAMOND';
  } else {
    shape = SHAPE_ROTATION[(safeLevel - 1) % SHAPE_ROTATION.length];
  }

  // Gravity mode: Lvl 1 static, then full 8-mode cycle with extra variety at higher tiers
  const gravity = GRAVITY_CYCLE[(safeLevel - 1) % GRAVITY_CYCLE.length];
  const gravityMeta = GRAVITY_META[gravity];
  const shapeMeta = SHAPE_META[shape];

  // Tile variety ramps smoothly from 12 on Lvl 1 up to all 24 tiles from Lvl 36+
  const tileVariety = Math.min(
    TILES_PER_THEME,
    Math.max(12, 11 + Math.ceil(safeLevel * 0.36))
  );

  // Calibrate time budget to actual playable tile count and difficulty tier
  const playableCount = getShapePlayableCoords(rows, cols, shape).length;
  const tierPressure = Math.floor((safeLevel - 1) / 15) * 4;
  const baseSecondsPerPair = Math.max(2.35, 3.85 - safeLevel * 0.015);
  const timeLimit = Math.max(
    65,
    Math.min(180, Math.round((playableCount / 2) * baseSecondsPerPair - tierPressure))
  );

  return {
    level: safeLevel,
    cols,
    rows,
    tileVariety,
    timeLimit,
    gravity,
    gravityLabel: gravityMeta.label,
    gravityShort: gravityMeta.short,
    shape,
    shapeLabel: shapeMeta.label,
    isMilestone,
  };
}

/**
 * 3-Star rating based on remaining time ratio (matches Time Bar star markers at 28% and 58%).
 */
export function calculateStars(timeRemaining: number, timeLimit: number): number {
  const ratio = timeRemaining / Math.max(1, timeLimit);
  if (ratio >= 0.52) return 3;
  if (ratio >= 0.24) return 2;
  return 1;
}

/**
 * Calculates coin reward on clearing a level (scales with level, stars, and max combo).
 */
export function calculateLevelCoins(level: number, stars: number, maxCombo: number): number {
  const base = 20 + Math.min(60, level * 2);
  const starBonus = stars * 15;
  const comboBonus = Math.min(40, Math.max(0, maxCombo - 1) * 5);
  const milestoneBonus = level % 10 === 0 ? 50 : 0;
  return base + starBonus + comboBonus + milestoneBonus;
}

/**
 * Reward Chest contents unlocked every STARS_PER_CHEST stars earned.
 */
export function getChestReward(chestNumber: number): ChestReward {
  return {
    coins: 100 + Math.min(200, chestNumber * 25),
    hints: 2,
    shuffles: 2,
  };
}

export function createEmptyPaddedGrid(rows: number, cols: number): Grid {
  return Array.from({ length: rows + 2 }, () => Array<TileCell | null>(cols + 2).fill(null));
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function countRemainingTiles(grid: Grid): number {
  let count = 0;
  for (let r = 1; r < grid.length - 1; r++) {
    for (let c = 1; c < grid[r].length - 1; c++) {
      if (grid[r][c] !== null) count++;
    }
  }
  return count;
}

function fisherYatesShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const DIRS: readonly [number, number][] = [
  [-1, 0], // UP
  [0, 1],  // RIGHT
  [1, 0],  // DOWN
  [0, -1], // LEFT
];

function pathLength(points: Point[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.abs(points[i].r - points[i - 1].r) + Math.abs(points[i].c - points[i - 1].c);
  }
  return len;
}

/**
 * Checks orthogonal path with <= 2 bends (max 3 segments) between two positions
 * on the padded (rows + 2) x (cols + 2) grid. Can traverse outer empty ring.
 */
export function findPathBetweenCoords(grid: Grid, a: Point, b: Point): Point[] | null {
  if (a.r === b.r && a.c === b.c) return null;

  const totalRows = grid.length;
  const totalCols = grid[0]?.length ?? 0;
  if (
    a.r < 0 || a.r >= totalRows || a.c < 0 || a.c >= totalCols ||
    b.r < 0 || b.r >= totalRows || b.c < 0 || b.c >= totalCols
  ) {
    return null;
  }

  const visitedTurn: number[][] = Array.from({ length: totalRows }, () =>
    Array<number>(totalCols).fill(99)
  );
  visitedTurn[a.r][a.c] = -1;

  interface Node {
    r: number;
    c: number;
    corners: Point[];
  }

  let frontier: Node[] = [{ r: a.r, c: a.c, corners: [a] }];

  for (let turns = 0; turns <= 2; turns++) {
    const nextFrontier: Node[] = [];
    let bestPath: Point[] | null = null;
    let bestLen = Infinity;

    for (const node of frontier) {
      for (const [dr, dc] of DIRS) {
        let nr = node.r + dr;
        let nc = node.c + dc;

        while (nr >= 0 && nr < totalRows && nc >= 0 && nc < totalCols) {
          if (nr === b.r && nc === b.c) {
            const candidate = [...node.corners, b];
            const len = pathLength(candidate);
            if (len < bestLen) {
              bestLen = len;
              bestPath = candidate;
            }
            break;
          }

          if (grid[nr][nc] !== null) {
            break;
          }

          if (visitedTurn[nr][nc] > turns) {
            visitedTurn[nr][nc] = turns;
            if (turns < 2) {
              nextFrontier.push({
                r: nr,
                c: nc,
                corners: [...node.corners, { r: nr, c: nc }],
              });
            }
          }

          nr += dr;
          nc += dc;
        }
      }
    }

    if (bestPath) {
      return bestPath;
    }

    frontier = nextFrontier;
    if (frontier.length === 0) break;
  }

  return null;
}

export function findConnectionPath(grid: Grid, a: Point, b: Point): Point[] | null {
  if (a.r === b.r && a.c === b.c) return null;
  const tileA = grid[a.r]?.[a.c];
  const tileB = grid[b.r]?.[b.c];
  if (!tileA || !tileB) return null;
  if (tileA.type !== tileB.type) return null;

  return findPathBetweenCoords(grid, a, b);
}

export function findAvailablePair(grid: Grid): AvailablePair | null {
  const byType = new Map<number, Point[]>();

  for (let r = 1; r < grid.length - 1; r++) {
    for (let c = 1; c < grid[r].length - 1; c++) {
      const cell = grid[r][c];
      if (cell !== null) {
        let list = byType.get(cell.type);
        if (!list) {
          list = [];
          byType.set(cell.type, list);
        }
        list.push({ r, c });
      }
    }
  }

  let best: AvailablePair | null = null;
  let bestScore = Infinity;

  for (const positions of byType.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const path = findPathBetweenCoords(grid, positions[i], positions[j]);
        if (path) {
          const score = (path.length - 2) * 1000 + pathLength(path);
          if (score < bestScore) {
            bestScore = score;
            best = { a: positions[i], b: positions[j], path };
            if (path.length === 2 && pathLength(path) === 1) {
              return best;
            }
          }
        }
      }
    }
  }

  return best;
}

export function applyGravity(grid: Grid, mode: GravityMode): Grid {
  const totalRows = grid.length;
  const totalCols = grid[0].length;
  const rows = totalRows - 2;
  const cols = totalCols - 2;

  if (mode === 'STATIC') {
    return cloneGrid(grid);
  }

  const next = createEmptyPaddedGrid(rows, cols);
  const midR = Math.floor(rows / 2);
  const midC = Math.floor(cols / 2);

  switch (mode) {
    case 'DOWN': {
      for (let c = 1; c <= cols; c++) {
        const tiles: TileCell[] = [];
        for (let r = 1; r <= rows; r++) {
          if (grid[r][c]) tiles.push(grid[r][c]!);
        }
        let writeR = rows;
        for (let i = tiles.length - 1; i >= 0; i--) {
          next[writeR--][c] = tiles[i];
        }
      }
      break;
    }
    case 'UP': {
      for (let c = 1; c <= cols; c++) {
        let writeR = 1;
        for (let r = 1; r <= rows; r++) {
          if (grid[r][c]) {
            next[writeR++][c] = grid[r][c]!;
          }
        }
      }
      break;
    }
    case 'LEFT': {
      for (let r = 1; r <= rows; r++) {
        let writeC = 1;
        for (let c = 1; c <= cols; c++) {
          if (grid[r][c]) {
            next[r][writeC++] = grid[r][c]!;
          }
        }
      }
      break;
    }
    case 'RIGHT': {
      for (let r = 1; r <= rows; r++) {
        const tiles: TileCell[] = [];
        for (let c = 1; c <= cols; c++) {
          if (grid[r][c]) tiles.push(grid[r][c]!);
        }
        let writeC = cols;
        for (let i = tiles.length - 1; i >= 0; i--) {
          next[r][writeC--] = tiles[i];
        }
      }
      break;
    }
    case 'SPLIT_VERTICAL': {
      for (let c = 1; c <= cols; c++) {
        let topWrite = 1;
        for (let r = 1; r <= midR; r++) {
          if (grid[r][c]) next[topWrite++][c] = grid[r][c]!;
        }
        const bottomTiles: TileCell[] = [];
        for (let r = midR + 1; r <= rows; r++) {
          if (grid[r][c]) bottomTiles.push(grid[r][c]!);
        }
        let bottomWrite = rows;
        for (let i = bottomTiles.length - 1; i >= 0; i--) {
          next[bottomWrite--][c] = bottomTiles[i];
        }
      }
      break;
    }
    case 'PULL_CENTER_V': {
      for (let c = 1; c <= cols; c++) {
        const topTiles: TileCell[] = [];
        for (let r = 1; r <= midR; r++) {
          if (grid[r][c]) topTiles.push(grid[r][c]!);
        }
        let topWrite = midR;
        for (let i = topTiles.length - 1; i >= 0; i--) {
          next[topWrite--][c] = topTiles[i];
        }
        let bottomWrite = midR + 1;
        for (let r = midR + 1; r <= rows; r++) {
          if (grid[r][c]) next[bottomWrite++][c] = grid[r][c]!;
        }
      }
      break;
    }
    case 'PULL_CENTER_H': {
      for (let r = 1; r <= rows; r++) {
        const leftTiles: TileCell[] = [];
        for (let c = 1; c <= midC; c++) {
          if (grid[r][c]) leftTiles.push(grid[r][c]!);
        }
        let leftWrite = midC;
        for (let i = leftTiles.length - 1; i >= 0; i--) {
          next[r][leftWrite--] = leftTiles[i];
        }
        let rightWrite = midC + 1;
        for (let c = midC + 1; c <= cols; c++) {
          if (grid[r][c]) next[r][rightWrite++] = grid[r][c]!;
        }
      }
      break;
    }
  }

  return next;
}

export function shuffleBoard(grid: Grid, rng: () => number = Math.random): Grid {
  const occupied: Point[] = [];
  const cells: TileCell[] = [];

  for (let r = 1; r < grid.length - 1; r++) {
    for (let c = 1; c < grid[r].length - 1; c++) {
      if (grid[r][c] !== null) {
        occupied.push({ r, c });
        cells.push({ ...grid[r][c]! });
      }
    }
  }

  if (occupied.length < 2) {
    return cloneGrid(grid);
  }

  const rows = grid.length - 2;
  const cols = grid[0].length - 2;

  for (let attempt = 0; attempt < 60; attempt++) {
    const shuffled = fisherYatesShuffle(cells, rng);
    const candidate = createEmptyPaddedGrid(rows, cols);
    for (let i = 0; i < occupied.length; i++) {
      candidate[occupied[i].r][occupied[i].c] = shuffled[i];
    }
    if (findAvailablePair(candidate) !== null) {
      return candidate;
    }
  }

  const fallback = cloneGrid(grid);
  outer: for (let i = 0; i < occupied.length; i++) {
    for (let j = i + 1; j < occupied.length; j++) {
      const p1 = occupied[i];
      const p2 = occupied[j];
      if (findPathBetweenCoords(fallback, p1, p2) !== null) {
        const targetType = fallback[p1.r][p1.c]!.type;
        if (fallback[p2.r][p2.c]!.type !== targetType) {
          for (let k = 0; k < occupied.length; k++) {
            const pk = occupied[k];
            if (k !== i && k !== j && fallback[pk.r][pk.c]!.type === targetType) {
              const tmp = fallback[p2.r][p2.c];
              fallback[p2.r][p2.c] = fallback[pk.r][pk.c];
              fallback[pk.r][pk.c] = tmp;
              break outer;
            }
          }
        } else {
          break outer;
        }
      }
    }
  }

  return fallback;
}

/**
 * Generates a fresh playable board honoring the level's shape mask and tile variety.
 * Every tile type appears an even number of times and at least one move is immediately playable.
 */
export function generateBoard(config: LevelConfig, rng: () => number = Math.random): Grid {
  const coords = getShapePlayableCoords(config.rows, config.cols, config.shape);
  if (coords.length < 2 || coords.length % 2 !== 0) {
    throw new Error(`Invalid playable cell count (${coords.length}) for level ${config.level}`);
  }

  const pairCount = coords.length / 2;
  const variety = Math.max(2, Math.min(config.tileVariety, TILES_PER_THEME));

  const allTypes = fisherYatesShuffle(
    Array.from({ length: TILES_PER_THEME }, (_, idx) => idx),
    rng
  ).slice(0, variety);

  const cells: TileCell[] = [];
  for (let i = 0; i < pairCount; i++) {
    const type = allTypes[i % variety];
    cells.push({ uid: `t-${config.level}-${i}-a`, type });
    cells.push({ uid: `t-${config.level}-${i}-b`, type });
  }

  const initial = createEmptyPaddedGrid(config.rows, config.cols);
  for (let i = 0; i < coords.length; i++) {
    initial[coords[i].r][coords[i].c] = cells[i];
  }

  return shuffleBoard(initial, rng);
}

export function calculateMatchReward(
  nowMs: number,
  lastMatchMs: number | null,
  currentCombo: number
): { nextCombo: number; points: number } {
  const isChain = lastMatchMs !== null && nowMs - lastMatchMs <= COMBO_WINDOW_MS;
  const nextCombo = isChain ? currentCombo + 1 : 1;
  return {
    nextCombo,
    points: BASE_MATCH_SCORE * nextCombo,
  };
}

export function applyMatchTimeBonus(currentTime: number, maxTime: number): number {
  return Math.min(maxTime, currentTime + MATCH_TIME_BONUS_SEC);
}
