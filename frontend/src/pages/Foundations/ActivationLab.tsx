import { useMemo, useState } from "react";
import MatrixGrid from "../../components/foundations/MatrixGrid";

type Cell = number | "";

const input: number[][] = [
  [-2, -1, 0, 1],
  [2, -3, 4, -1],
  [0, 3, -2, 5],
  [-4, 1, 2, -6],
];

type ActType = "relu" | "sigmoid" | "leakyRelu";

const ALPHA = 0.1;

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function activationLabel(act: ActType) {
  if (act === "relu") return "ReLU";
  if (act === "sigmoid") return "Sigmoid";
  return "LeakyReLU";
}

function activationFormula(act: ActType) {
  if (act === "relu") return "ReLU(x) = max(0, x)";
  if (act === "sigmoid") return "σ(x) = 1 / (1 + e^(−x))";
  return `LeakyReLU(x) = x (x≥0), else αx (α=${ALPHA})`;
}

function applyActivation(x: number, act: ActType) {
  if (act === "relu") return Math.max(0, x);
  if (act === "sigmoid") return 1 / (1 + Math.exp(-x));
  return x >= 0 ? x : ALPHA * x;
}

// ✅ IMPORTANT: round for display (fixes -0.30000000000000004)
function displayValue(val: number, act: ActType): number {
  if (act === "sigmoid") return Number(val.toFixed(2));
  if (act === "leakyRelu") return Number(val.toFixed(2));
  // ReLU: keep as-is (mostly ints)
  return val;
}

function inspectorExplanation(x: number, act: ActType) {
  const raw = applyActivation(x, act);
  const y = displayValue(raw, act);

  if (act === "relu") {
    if (x >= 0) {
      return {
        title: `ReLU(${fmt(x)}) = ${fmt(y)}`,
        detail: "Since x ≥ 0, ReLU keeps the value unchanged.",
      };
    }
    return {
      title: `ReLU(${fmt(x)}) = ${fmt(y)}`,
      detail: "Since x < 0, ReLU clamps it to 0.",
    };
  }

  if (act === "sigmoid") {
    return {
      title: `Sigmoid(${fmt(x)}) = 1 / (1 + e^(−${fmt(x)})) ≈ ${fmt(y)}`,
      detail: "Sigmoid squashes values into (0, 1).",
    };
  }

  // LeakyReLU
  if (x >= 0) {
    return {
      title: `LeakyReLU(${fmt(x)}) = ${fmt(y)}`,
      detail: "Since x ≥ 0, LeakyReLU keeps the value unchanged.",
    };
  }
  return {
    title: `LeakyReLU(${fmt(x)}) = α·x = ${ALPHA}×${fmt(x)} = ${fmt(y)}`,
    detail: `Since x < 0, we apply a small slope α=${ALPHA} instead of clamping to 0.`,
  };
}

export default function ActivationLab() {
  const [act, setAct] = useState<ActType>("relu");

  const rows = input.length;
  const cols = input[0].length;
  const totalSteps = rows * cols;

  const [step, setStep] = useState(0);

  const hasActive = step > 0;
  const activeIndex = Math.min(Math.max(step - 1, 0), totalSteps - 1);
  const activeRow = Math.floor(activeIndex / cols);
  const activeCol = activeIndex % cols;

  const output: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => "")
    );

    let filled = 0;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (filled < step) {
          const raw = applyActivation(input[i][j], act);
          grid[i][j] = displayValue(raw, act);
          filled++;
        }
      }
    }
    return grid;
  }, [act, step, rows, cols]);

  const label = activationLabel(act);

  const canNext = step < totalSteps;
  const x = input[activeRow][activeCol];
  const expl = inspectorExplanation(x, act);

  return (
    <div className="card stack">
      <div
        className="row"
        style={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <div className="stack" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>Activation Lab ({label})</h3>
          <div className="kpi">
            Step {step}/{totalSteps}
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          {/* ✅ wrap select so arrow styling works */}
          <div className="select-wrap">
            <select
              className="select"
              value={act}
              onChange={(e) => {
                setAct(e.target.value as ActType);
                setStep(0);
              }}
              aria-label="Choose activation function"
            >
              <option value="relu">ReLU</option>
              <option value="sigmoid">Sigmoid</option>
              <option value="leakyRelu">LeakyReLU</option>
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

      <div className="grid-2">
        {/* Left */}
        <div className="stack">
          <div className="row" style={{ gap: 26 }}>
            <div className="stack">
              <h4 style={{ margin: 0 }}>Input</h4>
              <MatrixGrid
                matrix={input}
                highlight={
                  hasActive ? { row: activeRow, col: activeCol, size: 1 } : undefined
                }
              />
            </div>

            <div className="stack">
              <h4 style={{ margin: 0 }}>Output ({label})</h4>
              <MatrixGrid matrix={output} />
            </div>
          </div>

          <div className="small" style={{ marginTop: 8 }}>
            {act === "relu" &&
              "ReLU sets all negative values to zero and keeps positive values unchanged."}
            {act === "sigmoid" &&
              "Sigmoid squashes values into (0, 1). Often used for probabilities."}
            {act === "leakyRelu" &&
              "LeakyReLU keeps a small slope for negatives so gradients don’t die completely."}
          </div>
        </div>

        {/* Right */}
        <div
          className="card"
          style={{
            position: "sticky",
            top: 16,
            background: "rgba(255,255,255,0.05)",
          }}
        >
          <div className="panel-title">
            <h4 style={{ margin: 0 }}>Inspector</h4>
            {hasActive && (
              <div className="kpi">
                Cell[{activeRow}, {activeCol}]
              </div>
            )}
          </div>

          {!hasActive ? (
            <p className="small" style={{ margin: 0 }}>
              Click <b>Next</b> to apply {label} to the first cell.
            </p>
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              <div className="code">{expl.title}</div>
              <div className="small">{activationFormula(act)}</div>
              <div className="small">{expl.detail}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
