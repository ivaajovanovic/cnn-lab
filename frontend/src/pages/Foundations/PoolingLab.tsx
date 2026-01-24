import { useMemo, useState } from "react";

type Cell = number | "";

const input: number[][] = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

type PoolMode = "max" | "avg";

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function poolAt(mat: number[][], r: number, c: number, size: number, mode: PoolMode) {
  const vals: number[] = [];
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      vals.push(mat[r + i][c + j]);
    }
  }

  if (mode === "max") {
    const m = Math.max(...vals);
    return { value: m, inspector: `max(${vals.join(", ")}) = ${m}` };
  } else {
    const s = vals.reduce((a, b) => a + b, 0);
    const a = s / vals.length;
    return { value: a, inspector: `avg(${vals.join(", ")}) = ${fmt(a)}` };
  }
}

/** Mini grid renderer matching the rest of the labs */
function MiniGrid({
  matrix,
  highlight,
}: {
  matrix: (number | "")[][];
  highlight?: { r: number; c: number; size: number };
}) {
  const rows = matrix.length;
  const cols = matrix[0].length;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 48px)`,
        gap: 10,
        padding: 14,
        borderRadius: 14,
        border: "1px solid rgba(255,255,255,0.10)",
        background: "rgba(0,0,0,0.18)",
        width: "fit-content",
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

          return (
            <div
              key={`${i}-${j}`}
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                border: isHighlighted
                  ? "1px solid rgba(124,200,255,0.70)"
                  : "1px solid rgba(255,255,255,0.12)",
                background: isHighlighted
                  ? "rgba(124,200,255,0.12)"
                  : "rgba(255,255,255,0.04)",
                boxShadow: isHighlighted ? "0 0 0 3px rgba(124,200,255,0.10)" : "none",
                display: "grid",
                placeItems: "center",
                color: "rgba(255,255,255,0.92)",
                fontSize: 15,
                fontWeight: 600,
                userSelect: "none",
              }}
            >
              {val === "" ? "" : val}
            </div>
          );
        })
      )}
    </div>
  );
}

export default function PoolingLab() {
  const poolSize = 2;
  const stride = 2;

  const inH = input.length;
  const inW = input[0].length;

  const outH = Math.floor((inH - poolSize) / stride) + 1;
  const outW = Math.floor((inW - poolSize) / stride) + 1;
  const totalSteps = outH * outW;

  const [mode, setMode] = useState<PoolMode>("max");
  const [step, setStep] = useState(0);

  const hasActive = step > 0;
  const activeIndex = Math.min(Math.max(step - 1, 0), Math.max(totalSteps - 1, 0));
  const outR = outW > 0 ? Math.floor(activeIndex / outW) : 0;
  const outC = outW > 0 ? activeIndex % outW : 0;

  const startR = outR * stride;
  const startC = outC * stride;

  const inspector = useMemo(() => {
    if (!hasActive) return null;
    return poolAt(input, startR, startC, poolSize, mode);
  }, [hasActive, mode, startR, startC]);

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () => Array.from({ length: outW }, () => ""));
    let filled = 0;

    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        if (filled < step) {
          const sr = r * stride;
          const sc = c * stride;
          const { value } = poolAt(input, sr, sc, poolSize, mode);
          grid[r][c] = value;
          filled++;
        }
      }
    }
    return grid;
  }, [mode, outH, outW, step]);

  const canNext = step < totalSteps;

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="stack" style={{ gap: 6 }}>
          <h3 style={{ margin: 0 }}>Pooling Lab</h3>
          <div className="kpi">
            {mode === "max" ? "MaxPool" : "AvgPool"} {poolSize}×{poolSize}, stride {stride} • Step{" "}
            {step}/{totalSteps}
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          {/* ✅ Styled toggle group */}
          <div className="toggle-group" role="tablist" aria-label="Pooling mode">
            <button
              type="button"
              className={`toggle-btn ${mode === "max" ? "active" : ""}`}
              onClick={() => {
                setMode("max");
                setStep(0);
              }}
              aria-pressed={mode === "max"}
            >
              Max
            </button>
            <button
              type="button"
              className={`toggle-btn ${mode === "avg" ? "active" : ""}`}
              onClick={() => {
                setMode("avg");
                setStep(0);
              }}
              aria-pressed={mode === "avg"}
            >
              Average
            </button>
          </div>

          <button className="btn" disabled={step === 0} onClick={() => setStep(0)}>
            Reset
          </button>

          <button className="btn" disabled={!canNext} onClick={() => setStep((s) => Math.min(s + 1, totalSteps))}>
            Next
          </button>
        </div>
      </div>

      <div className="grid-2">
        {/* LEFT */}
        <div className="stack" style={{ gap: 16 }}>
          <div className="row" style={{ gap: 26, alignItems: "flex-start" }}>
            <div className="stack">
              <h4 style={{ margin: 0 }}>
                Input <span className="small" style={{ marginLeft: 8 }}>highlight = pooling window</span>
              </h4>

              <MiniGrid
                matrix={input}
                highlight={hasActive ? { r: startR, c: startC, size: poolSize } : undefined}
              />
            </div>

            <div className="stack">
              <h4 style={{ margin: 0 }}>Output {outH}×{outW}</h4>
              <MiniGrid
                matrix={output}
                highlight={hasActive ? { r: outR, c: outC, size: 1 } : undefined}
              />
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="card" style={{ position: "sticky", top: 16, background: "rgba(255,255,255,0.05)" }}>
          <div className="panel-title">
            <h4 style={{ margin: 0 }}>Inspector</h4>
            {hasActive && <div className="kpi">Out[{outR}, {outC}]</div>}
          </div>

          {!hasActive ? (
            <p className="small" style={{ margin: 0 }}>
              Click <b>Next</b> to compute the first pooled cell.
            </p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              <div className="small">
                Window starts at input rows <b>{startR}..{startR + poolSize - 1}</b>, cols{" "}
                <b>{startC}..{startC + poolSize - 1}</b>.
              </div>

              <div className="code">{inspector?.inspector ?? "—"}</div>

              <div className="small">
                {mode === "max"
                  ? "MaxPool picks the strongest activation in the window."
                  : "AvgPool smooths by averaging values in the window."}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
