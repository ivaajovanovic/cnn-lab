import { useMemo, useState } from "react";
import MatrixGrid from "../../components/foundations/MatrixGrid";

type Cell = number | "";

const input = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

const kernel = [
  [1, 0],
  [0, -1],
];

function computeCell(inp: number[][], ker: number[][], outRow: number, outCol: number) {
  let sum = 0;
  for (let ki = 0; ki < ker.length; ki++) {
    for (let kj = 0; kj < ker[0].length; kj++) {
      sum += inp[outRow + ki][outCol + kj] * ker[ki][kj];
    }
  }
  return sum;
}

export default function ConvolutionLab() {
  const kSize = kernel.length;
  const outH = input.length - kSize + 1;
  const outW = input[0].length - kSize + 1;
  const totalSteps = outH * outW;

  const [step, setStep] = useState(0);

  const hasActive = step > 0;
  const activeIndex = Math.min(Math.max(step - 1, 0), totalSteps - 1);
  const activeRow = Math.floor(activeIndex / outW);
  const activeCol = activeIndex % outW;

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () => Array.from({ length: outW }, () => ""));
    let filled = 0;
    for (let i = 0; i < outH; i++) {
      for (let j = 0; j < outW; j++) {
        if (filled < step) {
          grid[i][j] = computeCell(input, kernel, i, j);
          filled++;
        }
      }
    }
    return grid;
  }, [step, outH, outW]);

  const canNext = step < totalSteps;

  const a = hasActive ? input[activeRow][activeCol] : 0;
  const b = hasActive ? input[activeRow][activeCol + 1] : 0;
  const c = hasActive ? input[activeRow + 1][activeCol] : 0;
  const d = hasActive ? input[activeRow + 1][activeCol + 1] : 0;
  const result = hasActive ? computeCell(input, kernel, activeRow, activeCol) : 0;

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="stack" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>Convolution Lab</h3>
          <div style={{ color: "var(--muted)", fontSize: 13 }}>
            Step {step}/{totalSteps}
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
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
          gridTemplateColumns: "2fr 1.05fr",
          gap: 18,
          alignItems: "start",
        }}
      >
        {/* LEFT */}
        <div className="stack">
          <div className="row" style={{ gap: 26, alignItems: "flex-start" }}>
            <div className="stack" style={{ gap: 8 }}>
              <h4 style={{ margin: 0 }}>Input</h4>
              <MatrixGrid
                matrix={input}
                highlight={hasActive ? { row: activeRow, col: activeCol, size: kSize } : undefined}
              />
            </div>

            <div className="stack" style={{ gap: 8 }}>
              <h4 style={{ margin: 0 }}>Kernel</h4>
              <MatrixGrid matrix={kernel} />
            </div>

            <div className="stack" style={{ gap: 8 }}>
              <h4 style={{ margin: 0 }}>Output</h4>
              <MatrixGrid matrix={output} />
            </div>
          </div>
        </div>

        {/* RIGHT (Inspector compact – no scroll) */}
        <div
          className="card"
          style={{
            position: "sticky",
            top: 16,
            background: "rgba(255,255,255,0.05)",
          }}
        >
          <div className="panel-title" style={{ marginBottom: 8 }}>
            <h4 style={{ margin: 0 }}>Inspector</h4>
            <span className="kpi">{hasActive ? `Output[${activeRow}, ${activeCol}]` : "Waiting"}</span>
          </div>

          {!hasActive ? (
            <p style={{ margin: 0 }} className="small">
              Click <b>Next</b> to compute the first output cell.
            </p>
          ) : (
            <div className="inspector-math">
              <div className="inspector-row">
                <span className="pill">{a}</span>
                <span className="op">×</span>
                <span className="pill">{kernel[0][0]}</span>
                <span className="op">+</span>

                <span className="pill">{b}</span>
                <span className="op">×</span>
                <span className="pill">{kernel[0][1]}</span>
              </div>

              <div className="inspector-row">
                <span className="pill">{c}</span>
                <span className="op">×</span>
                <span className="pill">{kernel[1][0]}</span>
                <span className="op">+</span>

                <span className="pill">{d}</span>
                <span className="op">×</span>
                <span className="pill">{kernel[1][1]}</span>
              </div>

              <div className="inspector-result">
                <span className="small">=</span>
                <span className="result">{result}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
