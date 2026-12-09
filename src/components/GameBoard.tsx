import React, { useEffect, useMemo, useRef, useState } from 'react';
import { THEMES } from '../game/themes';
import type { Grid, Point, ThemeId } from '../game/types';
import { TileArtwork } from './art/TileArtwork';
import { EmojiIcon } from './EmojiIcon';
import { ParticleCanvas, type ParticleCanvasHandle } from './ParticleCanvas';

export interface ActiveConnection {
  id: number;
  path: Point[];
  a: Point;
  b: Point;
  type: number;
}

export interface FloatingScore {
  id: number;
  xPercent: number;
  yPercent: number;
  label: string;
  combo: number;
}

export interface ComboBanner {
  id: number;
  text: string;
  combo: number;
}

interface GameBoardProps {
  grid: Grid;
  rows: number;
  cols: number;
  theme: ThemeId;
  combo?: number;
  frozen?: boolean;
  shakeKey?: number;
  dealKey?: number;
  remainingPairs?: number;
  selected: Point | null;
  hintPair: [Point, Point] | null;
  errorPair: [Point, Point] | null;
  connection: ActiveConnection | null;
  floatingScores: FloatingScore[];
  comboBanner?: ComboBanner | null;
  obscured: boolean;
  onTileTap: (point: Point) => void;
  particleRef: React.RefObject<ParticleCanvasHandle | null>;
  boardSurfaceRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * AAA Onet Connect responsive portrait board:
 * - Deep high-contrast midnight well with recessed slots for cleared spaces
 * - Luminous glossy warm-ivory 3D mahjong tiles with staggered deal-in cascade
 * - Combo Fever golden aura + micro screen-shake on 3x+ streaks
 * - Time Freeze crystalline ice rim when frozen
 * - Multi-layered electric lightning connector with sparkling corner nodes & starburst sparks
 */
export const GameBoard: React.FC<GameBoardProps> = ({
  grid,
  rows,
  cols,
  theme,
  combo = 0,
  frozen = false,
  shakeKey = 0,
  dealKey = 0,
  remainingPairs,
  selected,
  hintPair,
  errorPair,
  connection,
  floatingScores,
  comboBanner = null,
  obscured,
  onTileTap,
  particleRef,
  boardSurfaceRef,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 340, height: 480 });
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (shakeKey <= 0) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 250);
    return () => window.clearTimeout(id);
  }, [shakeKey]);

  const themeConfig = THEMES[theme];
  const lane = 12;
  const gap = cols >= 8 ? 3 : 4;

  const { cellW, cellH, boardW, boardH } = useMemo(() => {
    // Reserve 22px height cleanly for the subtle remaining-pairs ribbon below the board
    const availW = Math.max(120, size.width - lane * 2 - 4);
    const availH = Math.max(160, size.height - lane * 2 - 24);
    const maxW = (availW - gap * (cols - 1)) / cols;
    const maxH = (availH - gap * (rows - 1)) / rows;
    const targetW = Math.min(maxW, maxH * 0.94);
    const targetH = Math.min(maxH, targetW * 1.12);
    const finalW = Math.floor(Math.max(24, targetW));
    const finalH = Math.floor(Math.max(28, targetH));
    return {
      cellW: finalW,
      cellH: finalH,
      boardW: finalW * cols + gap * (cols - 1) + lane * 2,
      boardH: finalH * rows + gap * (rows - 1) + lane * 2,
    };
  }, [size.width, size.height, cols, rows, gap]);

  const coordToPx = (pt: Point): { x: number; y: number } => {
    let x: number;
    if (pt.c === 0) {
      x = lane * 0.45;
    } else if (pt.c === cols + 1) {
      x = boardW - lane * 0.45;
    } else {
      x = lane + (pt.c - 1) * (cellW + gap) + cellW / 2;
    }

    let y: number;
    if (pt.r === 0) {
      y = lane * 0.45;
    } else if (pt.r === rows + 1) {
      y = boardH - lane * 0.45;
    } else {
      y = lane + (pt.r - 1) * (cellH + gap) + cellH / 2;
    }

    return { x, y };
  };

  const connectorPolyline = useMemo(() => {
    if (!connection) return null;
    return connection.path
      .map((pt) => {
        const { x, y } = coordToPx(pt);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [connection, cellW, cellH, boardW, boardH]);

  const isSelected = (r: number, c: number) =>
    selected !== null && selected.r === r && selected.c === c;

  const isHinted = (r: number, c: number) =>
    hintPair !== null &&
    ((hintPair[0].r === r && hintPair[0].c === c) ||
      (hintPair[1].r === r && hintPair[1].c === c));

  const isError = (r: number, c: number) =>
    errorPair !== null &&
    ((errorPair[0].r === r && errorPair[0].c === c) ||
      (errorPair[1].r === r && errorPair[1].c === c));

  const isDisappearing = (r: number, c: number) =>
    connection !== null &&
    ((connection.a.r === r && connection.a.c === c) ||
      (connection.b.r === r && connection.b.c === c));

  const feverActive = combo >= 3;

  return (
    <div
      ref={wrapperRef}
      className="relative z-10 flex flex-1 w-full min-h-0 flex-col items-center justify-center gap-1.5 px-1.5 py-1"
    >
      <div
        ref={boardSurfaceRef}
        data-testid="game-board"
        className={`relative rounded-2xl transition-[border-color,box-shadow] duration-200 ${
          shaking ? 'animate-board-shake' : ''
        }`}
        style={{
          width: boardW,
          height: boardH,
          backgroundColor: themeConfig.boardBg,
          border: frozen
            ? '2px solid rgba(125, 211, 252, 0.92)'
            : feverActive
              ? '2px solid rgba(255, 224, 27, 0.85)'
              : `1.5px solid ${themeConfig.boardBorder}`,
          boxShadow: frozen
            ? 'inset 0 3px 22px rgba(14, 165, 233, 0.45), 0 0 28px rgba(56, 189, 248, 0.48), 0 10px 28px rgba(0,0,0,0.45)'
            : feverActive
              ? 'inset 0 3px 20px rgba(0, 0, 0, 0.55), 0 0 28px rgba(255, 214, 10, 0.44), 0 10px 28px rgba(0,0,0,0.45)'
              : 'inset 0 3px 18px rgba(0, 0, 0, 0.55), 0 8px 26px rgba(0,0,0,0.35)',
        }}
      >
        {/* Playable Tile Grid */}
        <div
          className="grid"
          style={{
            padding: lane,
            gridTemplateColumns: `repeat(${cols}, ${cellW}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellH}px)`,
            gap: `${gap}px`,
          }}
        >
          {Array.from({ length: rows }, (_, rIdx) => {
            const r = rIdx + 1;
            return Array.from({ length: cols }, (_, cIdx) => {
              const c = cIdx + 1;
              const cell = grid[r]?.[c] ?? null;

              if (!cell) {
                return (
                  <div
                    key={`empty-${r}-${c}`}
                    className="rounded-[11px]"
                    style={{
                      width: cellW,
                      height: cellH,
                      backgroundColor: themeConfig.boardSlotBg,
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.35)',
                    }}
                  />
                );
              }

              const spec = themeConfig.tiles[cell.type % themeConfig.tiles.length];
              const active = isSelected(r, c);
              const hinted = isHinted(r, c);
              const errored = isError(r, c);
              const popping = isDisappearing(r, c);
              const dealDelayMs = Math.min(220, (rIdx + cIdx) * 16);

              return (
                <button
                  key={`${dealKey}-${cell.uid}`}
                  type="button"
                  data-tile={`${r}-${c}`}
                  data-tile-type={cell.type}
                  data-hinted={hinted ? 'true' : undefined}
                  aria-label={obscured ? 'Skrytá dlaždice' : `${spec.label} (${r}, ${c})`}
                  aria-pressed={active}
                  disabled={obscured || popping}
                  onPointerDown={(e) => {
                    if (obscured || popping) return;
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    onTileTap({ r, c });
                  }}
                  onKeyDown={(e) => {
                    if (obscured || popping) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onTileTap({ r, c });
                    }
                  }}
                  className={`relative flex items-center justify-center rounded-[11px] p-[2px] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 ${
                    popping
                      ? 'animate-tile-pop pointer-events-none'
                      : errored
                        ? 'animate-tile-shake'
                        : active
                          ? 'z-20 scale-[1.09] -translate-y-0.5'
                          : hinted
                            ? 'z-10 animate-tile-hint'
                            : 'animate-tile-deal hover:brightness-105 active:scale-95'
                  }`}
                  style={{
                    width: cellW,
                    height: cellH,
                    animationDelay:
                      !popping && !errored && !active && !hinted ? `${dealDelayMs}ms` : undefined,
                    background: obscured
                      ? 'linear-gradient(180deg, #334155 0%, #1E293B 100%)'
                      : active
                        ? 'linear-gradient(180deg, #FFFFFF 0%, #FFF9D6 55%, #FFE794 100%)'
                        : `linear-gradient(180deg, #FFFFFF 0%, ${spec.bg} 55%, #FCECC2 100%)`,
                    border: active
                      ? '2.5px solid #FFE01B'
                      : errored
                        ? '2.5px solid #FF2A44'
                        : hinted
                          ? '2.5px solid #FFE01B'
                          : obscured
                            ? '1.5px solid #475569'
                            : '1.5px solid #2A2E45',
                    boxShadow: active
                      ? '0 0 0 3px rgba(255, 224, 27, 0.6), 0 0 22px rgba(255, 214, 10, 0.78), 0 5px 0 #C48A00'
                      : errored
                        ? '0 0 0 3px rgba(255, 42, 68, 0.65), 0 3px 0 #991B1B'
                        : obscured
                          ? '0 3px 0 #0F172A'
                          : 'inset 0 2px 0 rgba(255,255,255,0.96), 0 3.5px 0 #D6BC88, 0 5px 8px rgba(0, 0, 0, 0.44)',
                  }}
                >
                  {obscured ? (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full bg-slate-500/60"
                    />
                  ) : (
                    <TileArtwork theme={theme} typeIndex={cell.type} />
                  )}
                </button>
              );
            });
          })}
        </div>

        {/* Electric Neon Plasma Connector Line + Corner Spark Nodes + Endpoint Starbursts */}
        {connection && connectorPolyline && (
          <svg
            key={connection.id}
            width={boardW}
            height={boardH}
            viewBox={`0 0 ${boardW} ${boardH}`}
            className="animate-connector pointer-events-none absolute inset-0 z-30"
            aria-hidden="true"
          >
            {/* Wide glowing plasma aura */}
            <polyline
              points={connectorPolyline}
              fill="none"
              stroke={themeConfig.beamOuter}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.48"
            />
            {/* Crisp colored rail */}
            <polyline
              points={connectorPolyline}
              fill="none"
              stroke={themeConfig.beamOuter}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Pure white electric core */}
            <polyline
              points={connectorPolyline}
              fill="none"
              stroke={themeConfig.beamCore}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Glowing energy nodes at intermediate corner bends */}
            {connection.path.slice(1, -1).map((corner, cIdx) => {
              const { x, y } = coordToPx(corner);
              return (
                <circle
                  key={`corner-${cIdx}`}
                  cx={x}
                  cy={y}
                  r="5.5"
                  fill="#FFFFFF"
                  stroke={themeConfig.beamOuter}
                  strokeWidth="2.5"
                />
              );
            })}
            {/* Radiating comic starburst sparks at both matched tile endpoints */}
            {[connection.path[0], connection.path[connection.path.length - 1]].map((pt, endIdx) => {
              const { x, y } = coordToPx(pt);
              const angles = [0, 45, 90, 135, 180, 225, 270, 315];
              return (
                <g key={`burst-${endIdx}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r="8.5"
                    fill="#FFFFFF"
                    stroke={themeConfig.beamOuter}
                    strokeWidth="3"
                  />
                  {angles.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const r1 = 11;
                    const r2 = deg % 90 === 0 ? 21 : 17;
                    return (
                      <line
                        key={deg}
                        x1={x + Math.cos(rad) * r1}
                        y1={y + Math.sin(rad) * r1}
                        x2={x + Math.cos(rad) * r2}
                        y2={y + Math.sin(rad) * r2}
                        stroke="#FFFFFF"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
        )}

        {/* Pooled Multi-FX Particle Canvas */}
        <ParticleCanvas ref={particleRef} />

        {/* Celebratory Combo Fever Callout Banner (SKVĚLÉ! / MEGA! / LEGENDA!) */}
        {comboBanner && (
          <div
            key={comboBanner.id}
            aria-hidden="true"
            className="animate-fever-banner pointer-events-none absolute top-4 left-1/2 z-40 flex items-center gap-1.5 whitespace-nowrap rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 px-3.5 py-1 text-slate-950 shadow-[0_6px_24px_rgba(255,204,0,0.65)]"
          >
            <EmojiIcon symbol={comboBanner.combo >= 5 ? '⚡' : '🔥'} size="text-base" />
            <span className="font-display text-sm font-bold tracking-wide">
              {comboBanner.text}
            </span>
          </div>
        )}

        {/* Floating +100 / Combo Score Popups */}
        <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
          {floatingScores.map((fs) => (
            <div
              key={fs.id}
              className="animate-float-score font-display absolute whitespace-nowrap text-xl font-bold tracking-tight"
              style={{
                left: `${fs.xPercent}%`,
                top: `${fs.yPercent}%`,
                color: fs.combo >= 3 ? '#FFE01B' : '#FFFFFF',
                textShadow: '0 2px 8px rgba(0,0,0,0.9), 0 0 12px rgba(255,214,10,0.55)',
              }}
            >
              {fs.label}
            </div>
          ))}
        </div>
      </div>

      {/* Compact Remaining Pairs Ribbon cleanly below board */}
      {typeof remainingPairs === 'number' && remainingPairs > 0 && (
        <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-black/28 px-3 py-0.5 text-[11px] font-bold text-white/80 tabular-nums shadow-inner">
          <EmojiIcon symbol="🧩" size="text-xs" />
          <span>
            Zbývá <strong className="text-amber-300">{remainingPairs}</strong>{' '}
            {remainingPairs === 1 ? 'pár' : remainingPairs <= 4 ? 'páry' : 'párů'}
          </span>
          {frozen && (
            <span className="ml-1 inline-flex items-center gap-0.5 text-sky-300">
              <EmojiIcon symbol="❄️" size="text-xs" />
              Zmrazeno
            </span>
          )}
        </div>
      )}
    </div>
  );
};
