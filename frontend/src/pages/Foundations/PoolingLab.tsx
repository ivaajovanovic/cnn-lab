import { useMemo, useState } from "react";

type Cell = number | "";

const input: number[][] = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];

type PoolMode = "max" | "avg";

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function poolAt(mat: number[][], r: number, c: number, mode: PoolMode) {
  const vals = [
    mat[r][c],
    mat[r][c + 1],
    mat[r + 1][c],
    mat[r + 1][c + 1],
  ];

  if (mode === "max") {
    const m = Math.max(...vals);
    return { out: m, expr: `max(${vals.join(", ")}) = ${m}` };
  } else {
    const s = vals.reduce((a, b) => a + b, 0);
    const avg = s / 4;
    return { out: avg, expr: `avg(${vals.join(", ")}) = ${avg}` };
  }
}

export default function PoolingLab() {
  const [mode, setMode] = useState<PoolMode>("max");
  const [step, setStep] = useState(0);

  // fixed: 2x2 pooling, stride 2 on 4x4 -> output 2x2
  const outH = 2;
  const outW = 2;
  const totalSteps = outH * outW;

  const hasActive = step > 0;
  const activeIndex = clamp(step - 1, 0, totalSteps - 1);
  const outR = Math.floor(activeIndex / outW);
  const outC = activeIndex % outW;

  const startR = outR * 2;
  const startC = outC * 2;

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () =>
      Array.from({ length: outW }, () => "")
    );

    let filled = 0;
    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        if (filled < step) {
          const sr = r * 2;
          const sc = c * 2;
          grid[r][c] = poolAt(input, sr, sc, mode).out;
          filled++;
        }
      }
    }
    return grid;
  }, [mode, step]);

  const inspector = useMemo(() => {
    if (!hasActive) return null;
    return poolAt(input, startR, startC, mode);
  }, [hasActive, mode, startR, startC]);

  const canNext = step < totalSteps;

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="stack" style={{ gap: 6 }}>
          <h3 style={{ margin: 0 }}>Pooling Lab</h3>
          <div className="kpi">
            {mode === "max" ? "MaxPool" : "AveragePool"} 2×2, stride 2 • Step {step}/{totalSteps}
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          {/* ✅ NEW segmented control */}
          <div className="segmented" role="tablist" aria-label="Pooling mode">
            <button
              className={`segmented-btn ${mode === "max" ? "active" : ""}`}
              onClick={() => {
                setMode("max");
                setStep(0);
              }}
              type="button"
            >
              Max
            </button>
            <button
              className={`segmented-btn ${mode === "avg" ? "active" : ""}`}
              onClick={() => {
                setMode("avg");
                setStep(0);
              }}
              type="button"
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

      <div className="grid-2">
        {/* LEFT */}
        <div className="stack" style={{ gap: 16 }}>
          <div className="row" style={{ gap: 18, alignItems: "flex-start" }}>
            <div className="stack">
              <div className="panel-title">
                <h4 style={{ margin: 0 }}>Input</h4>
                <div className="kpi">highlight = pooling window</div>
              </div>

              {/* simple grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 52px)",
                  gap: 10,
                  padding: 10,
                  borderRadius: 14,
                  border: "1px solid rgba(255,255,255,0.10)",
                  background: "rgba(0,0,0,0.18)",
                  width: "fit-content",
                }}
              >
                {input.map((row, i) =>
                  row.map((v, j) => {
                    const isHi =
                      hasActive &&
                      i >= startR &&
                      i < startR + 2 &&
                      j >= startC &&
                      j < startC + 2;

                    return (
                      <div
                        key={`${i}-${j}`}
                        style={{
                          width: 52,
                          height: 52,
                          borderRadius: 12,
                          border: isHi
                            ? "1px solid rgba(124,200,255,0.70)"
                            : "1px solid rgba(255,255,255,0.12)",
                          background: isHi ? "rgba(124,200,255,0.12)" : "rgba(255,255,255,0.04)",
                          boxShadow: isHi ? "0 0 0 3px rgba(124,200,255,0.10)" : "none",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 600,
                        }}
                      >
                        {v}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="stack">
              <div className="panel-title">
                <h4 style={{ margin: 0 }}>Output</h4>
                <div className="kpi">2×2</div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 60px)",
                  gap: 10,
                  padding: 10,
                  borderRadius: 14,
                  border: "1px solid rgba(255,255,255,0.10)",
                  background: "rgba(0,0,0,0.18)",
                  width: "fit-content",
                }}
              >
                {output.map((row, i) =>
                  row.map((v, j) => {
                    const isHi = hasActive && i === outR && j === outC;
                    return (
                      <div
                        key={`${i}-${j}`}
                        style={{
                          width: 60,
                          height: 60,
                          borderRadius: 12,
                          border: isHi
                            ? "1px solid rgba(124,200,255,0.70)"
                            : "1px solid rgba(255,255,255,0.12)",
                          background: isHi ? "rgba(124,200,255,0.12)" : "rgba(255,255,255,0.04)",
                          boxShadow: isHi ? "0 0 0 3px rgba(124,200,255,0.10)" : "none",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 600,
                        }}
                      >
                        {v === "" ? "" : v}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="card" style={{ background: "rgba(255,255,255,0.05)" }}>
          <div className="panel-title">
            <h4 style={{ margin: 0 }}>Inspector</h4>
            {hasActive ? <div className="kpi">Out[{outR}, {outC}]</div> : null}
          </div>

          {!hasActive ? (
            <p className="small" style={{ margin: 0 }}>
              Click <b>Next</b> to compute the first pooled cell.
            </p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              <div className="small">
                Window is input rows <b>{startR}..{startR + 1}</b>, cols <b>{startC}..{startC + 1}</b>.
              </div>
              <div className="code">{inspector ? inspector.expr : "—"}</div>
              <div className="small">
                {mode === "max"
                  ? "Max pooling keeps the strongest activation in the window."
                  : "Average pooling smooths activations (keeps overall intensity)."}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
