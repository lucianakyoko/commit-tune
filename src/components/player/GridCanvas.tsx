"use client";

import { useEffect, useRef } from "react";

import type { Grid, Mode, ScaleId } from "@/lib/music/types";
import { SCALE_INTERVALS } from "@/lib/music/scales";

interface GridCanvasProps {
  grid: Grid;
  mode: Mode;
  scale?: ScaleId;
  root?: number;
  octave?: 2 | 3 | 4;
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
}: GridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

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

      grid.cells.forEach((day, index) => {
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
    };

    draw();

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(scroller);

    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    colorScheme.addEventListener("change", draw);

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      colorScheme.removeEventListener("change", draw);
    };
  }, [grid, mode, octave, root, scale]);

  return (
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
        aria-label={`Grade de contribuições de ${grid.cols} semanas por 7 dias, no modo ${mode}.`}
      />
    </div>
  );
}
