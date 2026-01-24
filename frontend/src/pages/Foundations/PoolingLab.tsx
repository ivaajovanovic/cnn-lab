import { useMemo, useState } from "react";
import MatrixGrid from "../../components/foundations/MatrixGrid";

type Cell = number | "";

const input: number[][] = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

type PoolMode = "max" | "avg";

const K = 2; // window
const STRIDE = 2;

function poolCell(inp: number[][], outRow: number, outCol: number, mode: PoolMode) {
  const r0 = outRow * STRIDE;
  const c0 = outCol * STRIDE;

  const windowVals = [
    inp[r0][c0],
    inp[r0][c0 + 1],
    inp[r0 + 1][c0],
    inp[r0 + 1][c0 + 1],
  ];

  if (mode === "max") return Math.max(...windowVals);

  const sum = windowVals.reduce((a, b) => a + b, 0);
  return Math.round((sum / windowVals.length) * 100) / 100;
}

export default function PoolingLab() {
  const outH = Math.floor((input.length - K) / STRIDE) + 1;
  const outW = Math.floor((input[0].length - K) / STRIDE) + 1;
  const totalSteps = outH * outW;

  const [mode, setMode] = useState<PoolMode>("max");
  const [step, setStep] = useState(0);

  const hasActive = step > 0;
  const activeIndex = Math.min(Math.max(step - 1, 0), totalSteps - 1);
  const activeRow = Math.floor(activeIndex / outW);
  const activeCol = activeIndex % outW;

  const highlight = hasActive
    ? { row: activeRow * STRIDE, col: activeCol * STRIDE, size: K }
    : undefined;

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () =>
      Array.from({ length: outW }, () => "")
    );

    let filled = 0;
    for (let i = 0; i < outH; i++) {
      for (let j = 0; j < outW; j++) {
        if (filled < step) {
          grid[i][j] = poolCell(input, i, j, mode);
          filled++;
        }
      }
    }
    return grid;
  }, [step, mode, outH, outW]);

  const canNext = step < totalSteps;

  const r0 = hasActive ? activeRow * STRIDE : 0;
  const c0 = hasActive ? activeCol * STRIDE : 0;

  const a = hasActive ? input[r0][c0] : 0;
  const b = hasActive ? input[r0][c0 + 1] : 0;
  const c = hasActive ? input[r0 + 1][c0] : 0;
  const d = hasActive ? input[r0 + 1][c0 + 1] : 0;

  const pooled = hasActive ? poolCell(input, activeRow, activeCol, mode) : 0;

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="stack" style={{ gap: 6 }}>
          <h3 style={{ margin: 0 }}>Pooling Lab</h3>

          <div className="row" style={{ gap: 10 }}>
            <span className="kpi">
              {mode === "max" ? "MaxPool" : "AvgPool"} {K}×{K}, stride {STRIDE}
            </span>
            <span className="kpi">
              Step {step}/{totalSteps}
            </span>
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <div className="segmented" aria-label="Pooling mode">
            <button
              type="button"
              className={`seg-btn ${mode === "max" ? "active" : ""}`}
              onClick={() => {
                setMode("max");
                setStep(0);
              }}
            >
              Max
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === "avg" ? "active" : ""}`}
              onClick={() => {
                setMode("avg");
                setStep(0);
              }}
            >
              Average
            </button>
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1.1fr",
          gap: 18,
          alignItems: "start",
        }}
      >
        {/* Left */}
        <div className="stack">
          <div className="row" style={{ gap: 26, alignItems: "flex-start" }}>
            <div className="stack">
              <div className="row" style={{ gap: 10, alignItems: "baseline" }}>
                <h4 style={{ margin: 0 }}>Input</h4>
                <span className="small">highlight = pooling window</span>
              </div>

              <MatrixGrid matrix={input} highlight={highlight} />
            </div>

            <div className="stack">
              <div className="row" style={{ gap: 10, alignItems: "baseline" }}>
                <h4 style={{ margin: 0 }}>Output</h4>
                <span className="small">
                  {outH}×{outW}
                </span>
              </div>

              <MatrixGrid matrix={output} />
            </div>
          </div>
        </div>

        {/* Right inspector */}
        <div
          className="card"
          style={{
            position: "sticky",
            top: 16,
            background: "rgba(255,255,255,0.05)",
          }}
        >
          <div className="panel-title" style={{ marginBottom: 10 }}>
            <h4 style={{ margin: 0 }}>Inspector</h4>
            <div className="kpi">{hasActive ? `Out[${activeRow}, ${activeCol}]` : "—"}</div>
          </div>

          {!hasActive ? (
            <p style={{ margin: 0 }}>
              Click <b>Next</b> to compute the first pooled cell.
            </p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <div className="code">{a}</div>
                <div className="code">{b}</div>
                <div className="code">{c}</div>
                <div className="code">{d}</div>
              </div>

              <div className="panel-title">
                <div className="small">{mode === "max" ? "Max value" : "Average value"}</div>
                <div style={{ fontSize: 28, fontWeight: 700 }}>{pooled}</div>
              </div>

              <div className="code" style={{ opacity: 0.9 }}>
                Window at input rows {r0}-{r0 + 1}, cols {c0}-{c0 + 1}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
