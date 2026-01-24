import { useMemo, useState } from "react";

type GridNum = number[][];
type Cell = number | "";

const IN = 9;     // input 9x9
const K = 3;      // kernel 3x3
const L1 = IN - K + 1; // 7
const L2 = L1 - K + 1; // 5

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeRandomInput(): GridNum {
  return Array.from({ length: IN }, () => Array.from({ length: IN }, () => randInt(0, 3)));
}

function conv2d(input: GridNum, w: GridNum): GridNum {
  const H = input.length;
  const W = input[0].length;
  const outH = H - K + 1;
  const outW = W - K + 1;
  const out = Array.from({ length: outH }, () => Array.from({ length: outW }, () => 0));
  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      let sum = 0;
      for (let i = 0; i < K; i++) {
        for (let j = 0; j < K; j++) {
          sum += input[r + i][c + j] * w[i][j];
        }
      }
      out[r][c] = sum;
    }
  }
  return out;
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

/** Re-usable compact grid */
function CompactGrid({
  title,
  matrix,
  cell = 28,
  highlight,
  onCellClick,
  selected,
  subtitle,
}: {
  title: string;
  subtitle?: string;
  matrix: (number | "")[][];
  cell?: number;
  highlight?: { r: number; c: number; size: number };
  onCellClick?: (r: number, c: number) => void;
  selected?: { r: number; c: number } | null;
}) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="panel-title" style={{ display: "flex", justifyContent: "space-between" }}>
        <div className="stack" style={{ gap: 2 }}>
          <h4 style={{ margin: 0 }}>{title}</h4>
          {subtitle ? <div className="kpi">{subtitle}</div> : null}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
          gap: 6,
          padding: 10,
          borderRadius: 14,
          border: "1px solid rgba(255,255,255,0.10)",
          background: "rgba(0,0,0,0.18)",
          width: "fit-content",
          maxWidth: "100%",
          overflow: "hidden",
        }}
      >
        {matrix.map((row, i) =>
          row.map((val, j) => {
            const isHi =
              !!highlight &&
              i >= highlight.r &&
              i < highlight.r + highlight.size &&
              j >= highlight.c &&
              j < highlight.c + highlight.size;

            const isSel = !!selected && selected.r === i && selected.c === j;

            return (
              <div
                key={`${i}-${j}`}
                onClick={onCellClick ? () => onCellClick(i, j) : undefined}
                style={{
                  width: cell,
                  height: cell,
                  borderRadius: 10,
                  border: isHi
                    ? "1px solid rgba(124,200,255,0.70)"
                    : isSel
                    ? "1px solid rgba(255,255,255,0.60)"
                    : "1px solid rgba(255,255,255,0.12)",
                  background: isHi
                    ? "rgba(124,200,255,0.12)"
                    : isSel
                    ? "rgba(255,255,255,0.10)"
                    : "rgba(255,255,255,0.04)",
                  boxShadow: isHi
                    ? "0 0 0 3px rgba(124,200,255,0.10)"
                    : isSel
                    ? "0 0 0 3px rgba(255,255,255,0.06)"
                    : "none",
                  display: "grid",
                  placeItems: "center",
                  fontVariantNumeric: "tabular-nums",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.92)",
                  cursor: onCellClick ? "pointer" : "default",
                  userSelect: "none",
                  transition: "all 120ms ease",
                }}
                title={typeof val === "number" ? `(${i},${j}) = ${val}` : `(${i},${j})`}
              >
                {val === "" ? "" : val}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const W1 = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1],
];

const W2 = [
  [0, 1, 0],
  [1, -4, 1],
  [0, 1, 0],
];

export default function ReceptiveFieldsLab() {
  const [seed, setSeed] = useState(0);

  const input = useMemo(() => {
    // re-gen with seed
    seed;
    return makeRandomInput();
  }, [seed]);

  const l1 = useMemo(() => conv2d(input, W1), [input]);
  const l2 = useMemo(() => conv2d(l1, W2), [l1]);

  // Select a layer2 cell (5x5)
  const [sel, setSel] = useState<{ r: number; c: number }>({ r: 0, c: 0 });

  // Step scan across L2 cells
  const total = L2 * L2;
  const idx = sel.r * L2 + sel.c;

  function next() {
    const ni = clamp(idx + 1, 0, total - 1);
    setSel({ r: Math.floor(ni / L2), c: ni % L2 });
  }

  // Mapping:
  // L2(r,c) uses L1 window r..r+2, c..c+2 (size 3)
  // Each L1 cell uses input window (size 3)
  // Union => input receptive field size 5, at top-left (r,c)
  const l1Window = { r: sel.r, c: sel.c, size: 3 };
  const inputRF = { r: sel.r, c: sel.c, size: 5 };

  // Small inspector details
  const l2Val = l2[sel.r][sel.c];
  const l1Range = `rows ${sel.r}..${sel.r + 2}, cols ${sel.c}..${sel.c + 2}`;
  const inRange = `rows ${sel.r}..${sel.r + 4}, cols ${sel.c}..${sel.c + 4}`;

  return (
    <div className="card stack" style={{ gap: 16 }}>
      {/* Header row */}
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div className="stack" style={{ gap: 6 }}>
          <h3 style={{ margin: 0 }}>Receptive Fields (2 Convolution Layers)</h3>
          <div className="kpi">
            Input 9×9 → Conv(3×3) → 7×7 → Conv(3×3) → 5×5 • Selected L2: ({sel.r},{sel.c})
          </div>
          <div className="small">
            Click any <b>Layer 2</b> cell to see exactly which <b>Layer 1</b> window it reads and which <b>Input</b> region it depends on.
          </div>
        </div>

        <div className="row" style={{ gap: 10 }}>
          <button className="btn" onClick={() => setSeed((s) => s + 1)}>
            Regenerate
          </button>
          <button className="btn" onClick={next} disabled={idx >= total - 1}>
            Next
          </button>
        </div>
      </div>

      {/* Main 3-column layout */}
      <div
        className="grid-2"
        style={{
          gridTemplateColumns: "1.2fr 1fr",
          alignItems: "start",
          gap: 16,
        }}
      >
        {/* LEFT: input + layer1 */}
        <div className="stack" style={{ gap: 14 }}>
          <div className="row" style={{ gap: 18, alignItems: "flex-start", flexWrap: "wrap" }}>
            <CompactGrid
              title="Input (9×9)"
              subtitle="highlight = receptive field in input (5×5)"
              matrix={input}
              cell={26}
              highlight={inputRF}
            />

            <div className="stack" style={{ gap: 10 }}>
              <div className="panel-title">
                <h4 style={{ margin: 0 }}>Layer 1 filter (3×3)</h4>
                <div className="kpi">fixed weights</div>
              </div>
              <CompactGrid title="W1" matrix={W1} cell={36} />
              <div className="small">Think: edge detector → creates a 7×7 feature map.</div>
            </div>
          </div>

          <CompactGrid
            title="Layer 1 Feature Map (7×7)"
            subtitle="highlight = window Layer 2 reads (3×3)"
            matrix={l1}
            cell={26}
            highlight={l1Window}
          />

          <div className="small" style={{ opacity: 0.92 }}>
            Key idea: two 3×3 convolutions (stride 1, no padding) make an effective receptive field of <b>5×5</b> in the original input.
          </div>
        </div>

        {/* RIGHT: layer2 + inspector */}
        <div className="stack" style={{ gap: 14 }}>
          <CompactGrid
            title="Layer 2 Output (5×5)"
            subtitle="click a cell to select it"
            matrix={l2}
            cell={28}
            onCellClick={(r, c) => setSel({ r, c })}
            selected={sel}
          />

          <div className="card" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="panel-title">
              <h4 style={{ margin: 0 }}>Inspector</h4>
              <div className="kpi">L2[{sel.r},{sel.c}] = {fmt(l2Val)}</div>
            </div>

            <div className="stack" style={{ gap: 10 }}>
              <div className="small">
                <b>Layer 2</b> cell reads this <b>Layer 1</b> window:
                <div className="code">{l1Range}</div>
              </div>

              <div className="small">
                That means it depends on this <b>Input receptive field</b>:
                <div className="code">{inRange}</div>
              </div>

              <div className="small">
                Why 5×5? Because: <b>3×3</b> (Layer 1) + <b>3×3</b> (Layer 2) → receptive field grows by 2 each layer.
              </div>

              <div className="small" style={{ opacity: 0.9 }}>
                Next step later: this “receptive field” idea is why Grad-CAM highlights areas — deep neurons summarize larger regions.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
