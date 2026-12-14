"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

import type { Grid, Level, Mode, ScaleId } from "@/lib/music/types";
import { SCALE_INTERVALS } from "@/lib/music/scales";

import { hitTest, type HitTestLayout } from "./hitTest";

interface GridCanvasProps {
  grid: Grid;
  mode: Mode;
  scale?: ScaleId;
  root?: number;
  octave?: 2 | 3 | 4;
  cursorCol?: number | null;
}

const DAY_LABELS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"] as const;
const DRUM_LABELS = ["sino", "palma", "prato", "tom", "chimbal", "caixa", "bumbo"] as const;
const NOTE_NAMES = [
  "Dó",
  "Dó#",
  "Ré",
  "Ré#",
  "Mi",
  "Fá",
  "Fá#",
  "Sol",
  "Sol#",
  "Lá",
  "Lá#",
  "Si",
] as const;
const MONTH_LABELS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;
const LEVEL_TOKENS = ["--l0", "--l1", "--l2", "--l3", "--l4"] as const;
const LEFT_GUTTER = 50;
const TOP_GUTTER = 20;
const MIN_STEP = 12;
const MAX_STEP = 18;

interface PaintGesture {
  pointerId: number;
  level: Level;
  lastIndex: number | null;
}

interface TapGesture {
  pointerId: number;
  index: number;
}

function rowLabel(
  row: number,
  mode: Mode,
  scale: ScaleId,
  root: number,
  octave: 2 | 3 | 4,
): string {
  if (mode === "day") return DAY_LABELS[row] ?? "";
  if (mode === "drums") return DRUM_LABELS[row] ?? "";

  const intervals = SCALE_INTERVALS[scale];
  const degree = 6 - row;
  const midi =
    12 * (octave + 1) +
    root +
    12 * Math.floor(degree / intervals.length) +
    (intervals[degree % intervals.length] ?? 0);

  return `${NOTE_NAMES[midi % 12] ?? ""}${Math.floor(midi / 12) - 1}`;
}

export function GridCanvas({
  grid,
  mode,
  scale = "pentMaj",
  root = 0,
  octave = 3,
  cursorCol = null,
}: GridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<HitTestLayout | null>(null);
  const paintGestureRef = useRef<PaintGesture | null>(null);
  const tapGestureRef = useRef<TapGesture | null>(null);
  const [paintedState, setPaintedState] = useState({ grid, cells: grid.cells });
  const [brush, setBrush] = useState<Level>(3);
  const cells = paintedState.grid === grid ? paintedState.cells : grid.cells;

  useEffect(() => {
    const canvas = canvasRef.current;
    const scroller = scrollerRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !scroller || !context) return;

    const draw = () => {
      const rootStyle = getComputedStyle(document.documentElement);
      const step = Math.max(
        MIN_STEP,
        Math.min(
          MAX_STEP,
          Math.floor(((scroller.clientWidth || 600) - LEFT_GUTTER - 2) / grid.cols),
        ),
      );
      const cellSize = step - 3;
      const width = LEFT_GUTTER + grid.cols * step + 2;
      const height = TOP_GUTTER + 7 * step + 2;
      const pixelRatio = Math.max(1, window.devicePixelRatio || 1);
      const levels = LEVEL_TOKENS.map((token) => rootStyle.getPropertyValue(token).trim());
      const muted = rootStyle.getPropertyValue("--text-secondary").trim();
      const monoFont = rootStyle.getPropertyValue("--font-jetbrains-mono").trim();
      const accent = rootStyle.getPropertyValue("--accent").trim();

      layoutRef.current = {
        cols: grid.cols,
        rows: 7,
        step,
        cellSize,
        left: LEFT_GUTTER,
        top: TOP_GUTTER,
        cells,
      };

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.font = `10px ${monoFont || '"JetBrains Mono"'}, monospace`;
      context.fillStyle = muted;
      context.textBaseline = "alphabetic";
      context.textAlign = "left";

      let lastMonth = -1;
      let lastMonthColumn = -9;

      for (let column = 0; column < grid.cols; column += 1) {
        const firstDay = grid.cells[column * 7];
        if (!firstDay) continue;

        const month = Number(firstDay.date.slice(5, 7)) - 1;
        if (month !== lastMonth && column - lastMonthColumn >= 3) {
          context.fillText(MONTH_LABELS[month] ?? "", LEFT_GUTTER + column * step, 12);
          lastMonth = month;
          lastMonthColumn = column;
        }
      }

      for (let row = 0; row < 7; row += 1) {
        context.fillText(
          rowLabel(row, mode, scale, root, octave),
          0,
          TOP_GUTTER + row * step + cellSize * 0.8,
        );
      }

      cells.forEach((day, index) => {
        if (!day) return;

        context.fillStyle = levels[day.level] ?? levels[0] ?? "#e1e8e3";
        const column = Math.floor(index / 7);
        const row = index % 7;
        const x = LEFT_GUTTER + column * step;
        const y = TOP_GUTTER + row * step;

        context.beginPath();
        context.roundRect(x, y, cellSize, cellSize, 2.5);
        context.fill();
      });

      if (cursorCol !== null && cursorCol >= 0 && cursorCol < grid.cols) {
        const cursorX = LEFT_GUTTER + cursorCol * step;
        context.save();
        context.globalAlpha = 0.14;
        context.fillStyle = accent;
        context.fillRect(cursorX, TOP_GUTTER, step, 7 * step);
        context.globalAlpha = 1;
        context.strokeStyle = accent;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(cursorX + 1, TOP_GUTTER - 2);
        context.lineTo(cursorX + 1, TOP_GUTTER + 7 * step);
        context.stroke();
        context.restore();
      }
    };

    draw();

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(scroller);
    window.addEventListener("resize", draw);

    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    colorScheme.addEventListener("change", draw);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", draw);
      themeObserver.disconnect();
      colorScheme.removeEventListener("change", draw);
    };
  }, [cells, cursorCol, grid, mode, octave, root, scale]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const layout = layoutRef.current;
    if (!scroller || !layout || cursorCol === null || cursorCol === undefined) return;

    const cursorX = LEFT_GUTTER + cursorCol * layout.step;
    const visibleRight = scroller.scrollLeft + scroller.clientWidth - layout.step * 4;
    if (cursorX < scroller.scrollLeft + LEFT_GUTTER || cursorX > visibleRight) {
      scroller.scrollTo({
        left: Math.max(0, cursorX - LEFT_GUTTER - 20),
        behavior: "smooth",
      });
    }
  }, [cursorCol]);

  function getCellIndex(event: ReactPointerEvent<HTMLCanvasElement>): number | null {
    const layout = layoutRef.current;
    if (!layout) return null;

    const bounds = event.currentTarget.getBoundingClientRect();
    return hitTest(event.clientX - bounds.left, event.clientY - bounds.top, layout);
  }

  function applyPaint(index: number, level: Level) {
    const currentDay = cells[index];
    if (!currentDay || currentDay.level === level) return;

    const updatedCells = [...cells];
    updatedCells[index] = { ...currentDay, level };
    setPaintedState({ grid, cells: updatedCells });
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const index = getCellIndex(event);
    if (index === null) return;

    if (event.pointerType === "touch") {
      tapGestureRef.current = { pointerId: event.pointerId, index };
      return;
    }

    const currentDay = cells[index];
    if (!currentDay) return;

    const level = currentDay.level === brush ? 0 : brush;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    paintGestureRef.current = { pointerId: event.pointerId, level, lastIndex: index };
    applyPaint(index, level);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLCanvasElement>) {
    const gesture = paintGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const index = getCellIndex(event);
    if (index === gesture.lastIndex) return;

    gesture.lastIndex = index;
    if (index !== null) applyPaint(index, gesture.level);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLCanvasElement>) {
    const tap = tapGestureRef.current;
    if (tap?.pointerId === event.pointerId) {
      const index = getCellIndex(event);
      if (index === tap.index) {
        const currentDay = cells[index];
        if (currentDay) applyPaint(index, currentDay.level === brush ? 0 : brush);
      }

      tapGestureRef.current = null;
    }

    if (paintGestureRef.current?.pointerId === event.pointerId) {
      paintGestureRef.current = null;
    }
  }

  function handlePointerCancel(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (tapGestureRef.current?.pointerId === event.pointerId) tapGestureRef.current = null;
    if (paintGestureRef.current?.pointerId === event.pointerId) paintGestureRef.current = null;
  }

  return (
    <div className="grid gap-3">
      <div
        ref={scrollerRef}
        className="w-full overflow-x-auto overscroll-x-contain"
        role="region"
        aria-label="Grade de contribuições. Role horizontalmente para ver todas as semanas."
        tabIndex={0}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Grade editável de contribuições de ${grid.cols} semanas por 7 dias, no modo ${mode}.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{ touchAction: "pan-x pan-y", cursor: "pointer" }}
        />
      </div>
      <div
        className="text-text-secondary flex flex-wrap items-center gap-2 text-xs"
        role="group"
        aria-label="Pincel de intensidade"
      >
        <span>Pincel</span>
        {([0, 1, 2, 3, 4] as const).map((level) => (
          <button
            key={level}
            type="button"
            className="size-5 cursor-pointer rounded-lg border"
            style={{
              background: `var(--l${level})`,
              borderColor: "var(--border)",
              outline: brush === level ? "2px solid var(--accent)" : undefined,
              outlineOffset: brush === level ? "2px" : undefined,
            }}
            aria-label={`Pincel nível ${level}${level === 0 ? ", apagar" : ""}`}
            aria-pressed={brush === level}
            onClick={() => setBrush(level)}
          />
        ))}
        <span className="ml-1">Clique ou arraste para pintar</span>
      </div>
    </div>
  );
}
