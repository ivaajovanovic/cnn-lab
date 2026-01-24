import { useMemo, useState } from "react";
import "./StridePaddingLab.css";

type Cell = number | "";

const input: number[][] = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

const kernel: number[][] = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1],
];

type PaddingMode = 0 | 1;

function outSize(n: number, k: number, s: number, p: number) {
  return Math.floor((n + 2 * p - k) / s) + 1;
}

function pad2d(mat: number[][], p: number) {
  const h = mat.length;
  const w = mat[0].length;
  const H = h + 2 * p;
  const W = w + 2 * p;

  const padded = Array.from({ length: H }, () => Array.from({ length: W }, () => 0));
  for (let i = 0; i < h; i++) {
    for (let j = 0; j < w; j++) {
      padded[i + p][j + p] = mat[i][j];
    }
  }
  return padded;
}

function isPaddingCell(i: number, j: number, p: number, inH: number, inW: number) {
  if (p === 0) return false;
  return i < p || j < p || i >= inH + p || j >= inW + p;
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function computeConvAt(padded: number[][], k: number[][], startR: number, startC: number) {
  const K = k.length;
  let sum = 0;
  const terms: string[] = [];

  for (let i = 0; i < K; i++) {
    for (let j = 0; j < K; j++) {
      const x = padded[startR + i][startC + j];
      const w = k[i][j];
      sum += x * w;
      terms.push(`${x}×${w}`);
    }
  }

  return { sum, expression: terms.join(" + ") };
}

function strideHint(stride: number) {
  if (stride === 1) return "Stride S=1 → window moves 1 cell each step (dense sampling).";
  if (stride === 2) return "Stride S=2 → window jumps 2 cells each step (downsampling).";
  return `Stride S=${stride} → window moves ${stride} cells each step.`;
}

function MiniGrid({
  matrix,
  highlight,
  paddingMask,
  cell = 46,
  gap = 10,
}: {
  matrix: (number | "")[][];
  highlight?: { r: number; c: number; size: number };
  paddingMask?: boolean[][];
  cell?: number;
  gap?: number;
}) {
  const cols = matrix[0].length;

  return (
    <div
      className="sp-grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gap,
      }}
    >
      {matrix.map((row, i) =>
        row.map((val, j) => {
          const isHighlighted =
            !!highlight &&
            i >= highlight.r &&
            i < highlight.r + highlight.size &&
            j >= highlight.c &&
            j < highlight.c + highlight.size;

          const isPad = paddingMask?.[i]?.[j] ?? false;

          return (
            <div
              key={`${i}-${j}`}
              className={[
                "sp-cell",
                isHighlighted ? "sp-cell--hi" : "",
                isPad ? "sp-cell--pad" : "",
              ].join(" ")}
              style={{ width: cell, height: cell }}
              title={isPad ? "Padding (0)" : undefined}
            >
              {val === "" ? "" : val}
            </div>
          );
        })
      )}
    </div>
  );
}

export default function StridePaddingLab() {
  const K = kernel.length;

  const [stride, setStride] = useState<number>(1);
  const [paddingMode, setPaddingMode] = useState<PaddingMode>(1);
  const p = paddingMode === 0 ? 0 : 1;

  const inH = input.length;
  const inW = input[0].length;

  const padded = useMemo(() => pad2d(input, p), [p]);
  const padH = padded.length;
  const padW = padded[0].length;

  const outH = outSize(inH, K, stride, p);
  const outW = outSize(inW, K, stride, p);
  const totalSteps = Math.max(0, outH * outW);

  const [step, setStep] = useState(0);
  const hasActive = step > 0;

  const activeIndex = Math.min(Math.max(step - 1, 0), Math.max(totalSteps - 1, 0));
  const outR = outW > 0 ? Math.floor(activeIndex / outW) : 0;
  const outC = outW > 0 ? activeIndex % outW : 0;

  const startR = outR * stride;
  const startC = outC * stride;

  const conv = useMemo(() => {
    if (!hasActive || totalSteps <= 0) return null;
    return computeConvAt(padded, kernel, startR, startC);
  }, [hasActive, padded, startR, startC, totalSteps]);

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () =>
      Array.from({ length: outW }, () => "")
    );

    let filled = 0;
    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        if (filled < step) {
          const sr = r * stride;
          const sc = c * stride;
          const { sum } = computeConvAt(padded, kernel, sr, sc);
          grid[r][c] = sum;
          filled++;
        }
      }
    }
    return grid;
  }, [outH, outW, padded, stride, step]);

  const paddingMask: boolean[][] = useMemo(() => {
    return Array.from({ length: padH }, (_, i) =>
      Array.from({ length: padW }, (_, j) => isPaddingCell(i, j, p, inH, inW))
    );
  }, [padH, padW, p, inH, inW]);

  const canNext = step < totalSteps;
  const shapeSummary = `Input ${inH}×${inW} → Padded ${padH}×${padW} → Output ${outH}×${outW}`;

  // Make padded grid slightly smaller so it always fits the viewport section
  const paddedCell = padW >= 6 ? 38 : 46;

  return (
    <div className="card stack sp-lab">
      {/* HEADER (fixed inside the lab card) */}
      <div className="sp-header">
        <div className="sp-header__left">
          <h3 style={{ margin: 0 }}>Stride &amp; Padding Lab</h3>
          <div className="kpi">
            K={K}×{K}, S={stride}, P={p} • Step {step}/{totalSteps}
          </div>
          <div className="small">{shapeSummary}</div>

          <div className="sp-legend small">
            <span>
              <span className="sp-dot sp-dot--hi" /> window
            </span>
            <span>
              <span className="sp-dot sp-dot--pad" /> padding
            </span>
          </div>
        </div>

        <div className="sp-controls">
          <div className="select-wrap">
            <select
              className="select"
              value={stride}
              onChange={(e) => {
                setStride(Number(e.target.value));
                setStep(0);
              }}
            >
              <option value={1}>Stride 1</option>
              <option value={2}>Stride 2</option>
            </select>
          </div>

          <div className="select-wrap">
            <select
              className="select"
              value={paddingMode}
              onChange={(e) => {
                setPaddingMode(Number(e.target.value) as PaddingMode);
                setStep(0);
              }}
            >
              <option value={0}>Padding 0 (valid)</option>
              <option value={1}>Padding 1 (same-ish)</option>
            </select>
          </div>

          <button className="btn" disabled={step === 0} onClick={() => setStep(0)}>
            Reset
          </button>

          <button
            className="btn"
            disabled={!canNext}
            onClick={() => setStep((s) => Math.min(s + 1, totalSteps))}
          >
            Next
          </button>
        </div>
      </div>

      {/* BODY (fills remaining height; no page scroll needed) */}
      <div className="sp-body">
        {/* LEFT COLUMN */}
        <div className="sp-left">
          {/* Row 1: Input + Kernel */}
          <div className="sp-row2">
            <div className="sp-panel">
              <div className="sp-panel__title">Input</div>
              <MiniGrid
                matrix={input}
                highlight={
                  hasActive
                    ? { r: Math.max(0, startR - p), c: Math.max(0, startC - p), size: K }
                    : undefined
                }
              />
            </div>

            <div className="sp-panel">
              <div className="sp-panel__title">Kernel</div>
              <MiniGrid matrix={kernel} />
            </div>
          </div>

          {/* Row 2: Padded */}
          <div className="sp-panel sp-panel--grow">
            <div className="sp-panel__title">Padded Input (P={p})</div>

            {/* This box can scroll ONLY if needed (usually not for 6×6) */}
            <div className="sp-gridbox">
              <MiniGrid
                matrix={padded}
                paddingMask={paddingMask}
                highlight={hasActive ? { r: startR, c: startC, size: K } : undefined}
                cell={paddedCell}
                gap={8}
              />
            </div>
          </div>

          {/* Row 3: Output */}
          <div className="sp-panel">
            <div className="sp-panel__title">Output ({outH}×{outW})</div>
            {outH <= 0 || outW <= 0 ? (
              <div className="small">
                Output size is 0×0 with these settings (try stride=1 or padding=1).
              </div>
            ) : (
              <MiniGrid
                matrix={output}
                highlight={hasActive ? { r: outR, c: outC, size: 1 } : undefined}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="sp-inspector card" style={{ background: "rgba(255,255,255,0.05)" }}>
          <div className="panel-title">
            <h4 style={{ margin: 0 }}>Inspector</h4>
            {hasActive && outH > 0 && outW > 0 && (
              <div className="kpi">
                Out[{outR}, {outC}]
              </div>
            )}
          </div>

          {!hasActive ? (
            <p className="small" style={{ margin: 0 }}>
              Click <b>Next</b> to compute the first output cell.
            </p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              <div className="small">
                Window starts at padded rows <b>{startR}..{startR + K - 1}</b>, cols{" "}
                <b>{startC}..{startC + K - 1}</b>.
              </div>

              <div className="code">{conv ? `${conv.expression} = ${fmt(conv.sum)}` : "—"}</div>

              <div className="small">{strideHint(stride)}</div>

              {p === 0 ? (
                <div className="small">
                  P=0 (“valid”) → the window must fully fit inside the original input.
                </div>
              ) : (
                <div className="small">
                  P=1 adds a border of zeros → windows can reach edges (“same-ish”).
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
