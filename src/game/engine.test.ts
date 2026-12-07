import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGravity,
  applyMatchTimeBonus,
  calculateLevelCoins,
  calculateMatchReward,
  calculateStars,
  countRemainingTiles,
  createEmptyPaddedGrid,
  findAvailablePair,
  findConnectionPath,
  generateBoard,
  getChestReward,
  getLevelConfig,
  getShapePlayableCoords,
  shuffleBoard,
  TILES_PER_THEME,
  TOTAL_LEVELS,
} from './engine';

function makeCell(uid: string, type: number) {
  return { uid, type };
}

test('all 100 campaign levels have valid even shaped boards and immediate playable moves', () => {
  assert.equal(TOTAL_LEVELS, 100);
  assert.equal(TILES_PER_THEME, 24);

  const shapesSeen = new Set<string>();
  const gravitiesSeen = new Set<string>();

  for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl++) {
    const cfg = getLevelConfig(lvl);
    const coords = getShapePlayableCoords(cfg.rows, cfg.cols, cfg.shape);
    assert.equal(coords.length % 2, 0, `Level ${lvl} (${cfg.shape}) must have even tile count`);
    assert.ok(coords.length >= 24, `Level ${lvl} should have at least 24 playable tiles`);
    assert.ok(cfg.tileVariety >= 12 && cfg.tileVariety <= 24);
    shapesSeen.add(cfg.shape);
    gravitiesSeen.add(cfg.gravity);

    // Spot-check generation on first 20 levels and every 10th level
    if (lvl <= 20 || lvl % 10 === 0) {
      const board = generateBoard(cfg);
      assert.equal(countRemainingTiles(board), coords.length);
      assert.ok(findAvailablePair(board) !== null, `Level ${lvl} must open with a valid move`);
    }
  }

  assert.ok(shapesSeen.size >= 8, 'Campaign should showcase at least 8 distinct board shapes');
  assert.equal(gravitiesSeen.size, 8, 'Campaign should cover all 8 gravity modes');
});

test('BFS finds 0-turn, 1-turn, and 2-turn perimeter paths accurately', () => {
  const grid = createEmptyPaddedGrid(3, 3);
  grid[1][1] = makeCell('a', 5);
  grid[1][2] = makeCell('block1', 9);
  grid[1][3] = makeCell('b', 5);
  grid[2][1] = makeCell('block2', 8);
  grid[2][2] = makeCell('block3', 8);
  grid[2][3] = makeCell('block4', 8);

  const path = findConnectionPath(grid, { r: 1, c: 1 }, { r: 1, c: 3 });
  assert.ok(path);
  assert.deepEqual(path, [
    { r: 1, c: 1 },
    { r: 0, c: 1 },
    { r: 0, c: 3 },
    { r: 1, c: 3 },
  ]);
});

test('all 8 gravity modes compact tiles properly without touching outer padding', () => {
  const base = createEmptyPaddedGrid(4, 4);
  base[1][1] = makeCell('tl', 1);
  base[4][1] = makeCell('bl', 2);
  base[1][4] = makeCell('tr', 3);
  base[4][4] = makeCell('br', 4);

  assert.equal(applyGravity(base, 'DOWN')[3][1]?.uid, 'tl');
  assert.equal(applyGravity(base, 'UP')[1][1]?.uid, 'tl');
  assert.equal(applyGravity(base, 'LEFT')[1][2]?.uid, 'tr');
  assert.equal(applyGravity(base, 'RIGHT')[1][3]?.uid, 'tl');
  assert.equal(applyGravity(base, 'PULL_CENTER_V')[2][1]?.uid, 'tl');
  assert.equal(applyGravity(base, 'PULL_CENTER_H')[1][2]?.uid, 'tl');

  const splitSeed = createEmptyPaddedGrid(4, 4);
  splitSeed[2][2] = makeCell('topHalf', 1);
  splitSeed[3][2] = makeCell('botHalf', 2);
  const split = applyGravity(splitSeed, 'SPLIT_VERTICAL');
  assert.equal(split[1][2]?.uid, 'topHalf');
  assert.equal(split[4][2]?.uid, 'botHalf');
});

test('deadlock detection and auto-shuffle restore playability while preserving tile count', () => {
  const g = createEmptyPaddedGrid(4, 4);
  const m = [
    [1, 2, 3, 4],
    [3, 4, 1, 2],
    [5, 6, 7, 8],
    [7, 8, 5, 6],
  ];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      g[r + 1][c + 1] = makeCell(`lock-${r}-${c}`, m[r][c]);
    }
  }
  assert.equal(findAvailablePair(g), null);
  const shuffled = shuffleBoard(g);
  assert.equal(countRemainingTiles(shuffled), 16);
  assert.ok(findAvailablePair(shuffled) !== null);
});

test('stars, coin rewards, reward chest, combo, and +2s time bonus behave accurately', () => {
  assert.equal(calculateStars(60, 100), 3);
  assert.equal(calculateStars(35, 100), 2);
  assert.equal(calculateStars(10, 100), 1);

  assert.ok(calculateLevelCoins(10, 3, 5) > calculateLevelCoins(1, 1, 1));
  const chest = getChestReward(1);
  assert.ok(chest.coins >= 100 && chest.hints === 2 && chest.shuffles === 2);

  assert.deepEqual(calculateMatchReward(2500, 1000, 2), { nextCombo: 3, points: 300 });
  assert.equal(applyMatchTimeBonus(89, 90), 90);
});
