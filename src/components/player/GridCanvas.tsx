"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

import type { Grid, Level, Mode, ScaleId } from "@/lib/music/types";
import type { Day } from "@/lib/music/types";
import { SCALE_INTERVALS } from "@/lib/music/scales";

import { BrushPicker } from "./BrushPicker";
import { hitTest, type HitTestLayout } from "./hitTest";

interface GridCanvasProps {
  grid: Grid;
  mode: Mode;
  scale?: ScaleId;
  root?: number;
  octave?: 2 | 3 | 4;
  cursorCol?: number | null;
  onPaint?(day: Day, index: number, level: Level): void;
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
  startX: number;
  startY: number;
}

const TAP_MOVEMENT_THRESHOLD = 8;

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
  onPaint,
}: GridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<HitTestLayout | null>(null);
  const paintGestureRef = useRef<PaintGesture | null>(null);
  const tapGestureRef = useRef<TapGesture | null>(null);
  const keyboardCellRefs = useRef(new Map<number, HTMLButtonElement>());
  const [brush, setBrush] = useState<Level>(3);
  const [keyboardCellIndex, setKeyboardCellIndex] = useState(() =>
    Math.max(
      0,
      grid.cells.findIndex((day) => day !== null),
    ),
  );
  const cells = grid.cells;
  const activeDays = useMemo(() => cells.filter((day) => day && day.level > 0).length, [cells]);
  const monthlySummary = useMemo(() => {
    const months = new Map<string, { activeDays: number; contributions: number }>();

    for (const day of cells) {
      if (!day) continue;

      const month = day.date.slice(0, 7);
      const summary = months.get(month) ?? { activeDays: 0, contributions: 0 };
      summary.activeDays += day.level > 0 ? 1 : 0;
      summary.contributions += day.count;
      months.set(month, summary);
    }

    return Array.from(months, ([month, summary]) => ({ month, ...summary }));
  }, [cells]);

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

      const labels = Array.from({ length: 7 }, (_, row) =>
        rowLabel(row, mode, scale, root, octave),
      );
      labels.forEach((label, row) => {
        context.fillText(label, 0, TOP_GUTTER + row * step + cellSize * 0.8);
      });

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
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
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

    const paintedDay = { ...currentDay, level };
    onPaint?.(paintedDay, index, level);
  }

  function handleKeyboardCellKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
    row: number,
  ) {
    let nextIndex: number | null = null;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = index - 7;
        break;
      case "ArrowRight":
        nextIndex = index + 7;
        break;
      case "ArrowUp":
        if (row > 0) nextIndex = index - 1;
        break;
      case "ArrowDown":
        if (row < 6) nextIndex = index + 1;
        break;
      case "Home":
        nextIndex = event.ctrlKey
          ? cells.findIndex((day) => day !== null)
          : Math.floor(index / 7) * 7 + row;
        break;
      case "End":
        if (event.ctrlKey) {
          nextIndex = -1;
          for (let candidate = cells.length - 1; candidate >= 0; candidate -= 1) {
            if (cells[candidate]) {
              nextIndex = candidate;
              break;
            }
          }
        } else {
          nextIndex = (grid.cols - 1) * 7 + row;
        }
        break;
      default:
        return;
    }

    event.preventDefault();
    if (nextIndex === null) return;

    const step =
      event.key === "ArrowRight" || (event.key === "End" && !event.ctrlKey)
        ? 7
        : event.key === "ArrowLeft" || (event.key === "Home" && !event.ctrlKey)
          ? -7
          : nextIndex >= index
            ? 1
            : -1;
    while (nextIndex >= 0 && nextIndex < cells.length && !cells[nextIndex]) nextIndex += step;
    if (nextIndex < 0 || nextIndex >= cells.length || !cells[nextIndex]) return;

    setKeyboardCellIndex(nextIndex);
    keyboardCellRefs.current.get(nextIndex)?.focus();
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const index = getCellIndex(event);
    if (index === null) return;

    if (event.pointerType === "touch") {
      tapGestureRef.current = {
        pointerId: event.pointerId,
        index,
        startX: event.clientX,
        startY: event.clientY,
      };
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
    const tap = tapGestureRef.current;
    if (tap?.pointerId === event.pointerId) {
      if (
        Math.hypot(event.clientX - tap.startX, event.clientY - tap.startY) > TAP_MOVEMENT_THRESHOLD
      ) {
        tapGestureRef.current = null;
      }
      return;
    }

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
    <div className="grid min-w-0 gap-3">
      <div
        ref={scrollerRef}
        className="w-full min-w-0 overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        role="region"
        aria-label="Grade de contribuições. Role horizontalmente para ver todas as semanas."
        tabIndex={0}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Grade de contribuições de ${grid.username}, ${activeDays} dias ativos. ${grid.cols} semanas por 7 dias, no modo ${mode}. Rótulos das linhas: ${Array.from(
            { length: 7 },
            (_, row) => rowLabel(row, mode, scale, root, octave),
          ).join(", ")}.`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{ touchAction: "pan-x pan-y pinch-zoom", cursor: "pointer" }}
        />
      </div>
      <div className="keyboard-grid sr-only">
        <p id="keyboard-grid-help">
          Grade editável. Use as setas para escolher um dia e Espaço ou Enter para pintar com o
          pincel selecionado. Início e Fim percorrem a semana; Ctrl+Início e Ctrl+Fim percorrem a
          grade toda.
        </p>
        <div
          role="grid"
          aria-label={`Editar a grade de contribuições de ${grid.username}`}
          aria-describedby="keyboard-grid-help"
          aria-rowcount={7}
          aria-colcount={grid.cols}
        >
          {Array.from({ length: 7 }, (_, row) => (
            <div role="row" key={row} className="flex min-w-max items-center gap-1 py-0.5">
              <span className="w-12 shrink-0 font-mono text-xs text-[var(--text-secondary)]">
                {rowLabel(row, mode, scale, root, octave)}
              </span>
              {Array.from({ length: grid.cols }, (_, column) => {
                const index = column * 7 + row;
                const day = cells[index];

                return (
                  <div
                    role="gridcell"
                    key={index}
                    aria-selected={Boolean(day && day.level > 0)}
                    className="grid size-8 shrink-0 place-items-center"
                  >
                    <button
                      ref={(element) => {
                        if (element) keyboardCellRefs.current.set(index, element);
                        else keyboardCellRefs.current.delete(index);
                      }}
                      type="button"
                      disabled={!day}
                      tabIndex={index === keyboardCellIndex && day ? 0 : -1}
                      aria-label={
                        day
                          ? `${day.date}, ${day.count} contribuições, intensidade ${day.level}`
                          : `Semana ${column + 1}, ${rowLabel(row, mode, scale, root, octave)}, sem data`
                      }
                      aria-pressed={Boolean(day && day.level > 0)}
                      onFocus={() => setKeyboardCellIndex(index)}
                      onKeyDown={(event) => handleKeyboardCellKeyDown(event, index, row)}
                      onClick={() => {
                        if (day) applyPaint(index, day.level === brush ? 0 : brush);
                      }}
                      className="size-6 rounded border focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed"
                      style={{
                        background: `var(--l${day?.level ?? 0})`,
                        borderColor: "var(--border)",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <table className="sr-only">
        <caption>Resumo mensal da grade de contribuições de {grid.username}</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col">Dias ativos</th>
            <th scope="col">Contribuições</th>
          </tr>
        </thead>
        <tbody>
          {monthlySummary.map(({ month, activeDays: monthActiveDays, contributions }) => {
            const [year, monthNumber] = month.split("-");
            const label = `${MONTH_LABELS[Number(monthNumber) - 1] ?? monthNumber} ${year}`;

            return (
              <tr key={month}>
                <th scope="row">{label}</th>
                <td>{monthActiveDays}</td>
                <td>{contributions}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{activeDays}</td>
            <td>{grid.total}</td>
          </tr>
        </tfoot>
      </table>
      <BrushPicker value={brush} onValueChange={setBrush} />
    </div>
  );
}
