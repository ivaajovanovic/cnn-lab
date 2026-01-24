import { useMemo, useState } from "react";

type Cell = number | "";
type GridNum = number[][];

type FilterDef = {
  id: string;
  name: string;
  w: number[][];
};

const H = 12;
const W = 12;
const K = 3;

const FILTERS: FilterDef[] = [
  {
    id: "edge-v",
    name: "Edge (Vertical)",
    w: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
  },
  {
    id: "edge-h",
    name: "Edge (Horizontal)",
    w: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
  },
  {
    id: "center",
    name: "Center/Spot",
    w: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
  },
];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function makeRandomInput(): GridNum {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => randInt(0, 3)));
}

function placePatch(base: GridNum, patch: GridNum, top: number, left: number) {
  for (let i = 0; i < patch.length; i++) {
    for (let j = 0; j < patch[0].length; j++) {
      base[top + i][left + j] = patch[i][j];
    }
  }
}

/** keep input values in 0..3 */
function normalizeTo03(patch: GridNum): GridNum {
  return patch.map((r) => r.map((x) => clamp(x + 1, 0, 3)));
}

/** strong mismatch but still legal 0..3 */
function invert03(patch: GridNum): GridNum {
  return patch.map((r) => r.map((x) => 3 - x));
}

function convAt(input: GridNum, w: GridNum, r: number, c: number) {
  let sum = 0;
  const terms: string[] = [];
  for (let i = 0; i < K; i++) {
    for (let j = 0; j < K; j++) {
      const x = input[r + i][c + j];
      const ww = w[i][j];
      sum += x * ww;
      terms.push(`${x}×${ww}`);
    }
  }
  return { sum, expr: terms.join(" + ") };
}

function computeResponse(input: GridNum, w: GridNum) {
  const outH = H - K + 1; // 10
  const outW = W - K + 1; // 10
  const out: number[][] = Array.from({ length: outH }, () => Array.from({ length: outW }, () => 0));
  for (let r = 0; r < outH; r++) {
    for (let c = 0; c < outW; c++) {
      out[r][c] = convAt(input, w, r, c).sum;
    }
  }
  return out;
}

function argMax2d(mat: number[][]) {
  let best = -Infinity;
  let br = 0;
  let bc = 0;
  for (let r = 0; r < mat.length; r++) {
    for (let c = 0; c < mat[0].length; c++) {
      const v = mat[r][c];
      if (v > best) {
        best = v;
        br = r;
        bc = c;
      }
    }
  }
  return { r: br, c: bc, v: best };
}

function fmt(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function CompactGrid({
  matrix,
  cell,
  highlight,
  onCellClick,
  valueColorize,
  selected,
}: {
  matrix: (number | "")[][];
  cell: number;
  highlight?: { r: number; c: number; size: number };
  onCellClick?: (r: number, c: number) => void;
  valueColorize?: (v: number) => { bg: string; fg: string };
  selected?: { r: number; c: number } | null;
}) {
  const cols = matrix[0]?.length ?? 0;

  return (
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

          let bg = "rgba(255,255,255,0.04)";
          let fg = "rgba(255,255,255,0.92)";

          if (typeof val === "number" && valueColorize) {
            const c = valueColorize(val);
            bg = c.bg;
            fg = c.fg;
          }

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
                  : bg,
                boxShadow: isHi
                  ? "0 0 0 3px rgba(124,200,255,0.10)"
                  : isSel
                  ? "0 0 0 3px rgba(255,255,255,0.06)"
                  : "none",
                display: "grid",
                placeItems: "center",
                fontVariantNumeric: "tabular-nums",
                fontSize: cell <= 22 ? 11 : 12,
                fontWeight: 650,
                color: fg,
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
  );
}

export default function PatternMatchLab() {
  const [filterId, setFilterId] = useState<string>(FILTERS[0].id);
  const filter = useMemo(() => FILTERS.find((f) => f.id === filterId)!, [filterId]);

  const [seed, setSeed] = useState(0);

  const { input, posMatch, posMismatch } = useMemo(() => {
    const base = makeRandomInput();

    let r1 = randInt(0, H - K);
    let c1 = randInt(0, W - K);
    let r2 = randInt(0, H - K);
    let c2 = randInt(0, W - K);

    let guard = 0;
    while (guard < 50) {
      const overlap = Math.abs(r1 - r2) < K && Math.abs(c1 - c2) < K;
      if (!overlap) break;
      r2 = randInt(0, H - K);
      c2 = randInt(0, W - K);
      guard++;
    }

    const matchPatch = normalizeTo03(filter.w);
    const mismatchPatch = invert03(matchPatch);

    placePatch(base, matchPatch, r1, c1);
    placePatch(base, mismatchPatch, r2, c2);

    return { input: base, posMatch: { r: r1, c: c1 }, posMismatch: { r: r2, c: c2 } };
  }, [seed, filter.w]);

  const outH = H - K + 1; // 10
  const outW = W - K + 1; // 10
  const totalSteps = outH * outW;

  const [step, setStep] = useState(0);
  const hasActive = step > 0;

  const activeIndex = clamp(step - 1, 0, totalSteps - 1);
  const outR = Math.floor(activeIndex / outW);
  const outC = activeIndex % outW;

  const startR = outR;
  const startC = outC;

  const fullResponse = useMemo(() => computeResponse(input, filter.w), [input, filter.w]);
  const best = useMemo(() => argMax2d(fullResponse), [fullResponse]);

  const responseProgress: Cell[][] = useMemo(() => {
    const grid: Cell[][] = Array.from({ length: outH }, () => Array.from({ length: outW }, () => ""));
    let filled = 0;
    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        if (filled < step) {
          grid[r][c] = fullResponse[r][c];
          filled++;
        }
      }
    }
    return grid;
  }, [outH, outW, fullResponse, step]);

  const convNow = useMemo(() => {
    if (!hasActive) return null;
    return convAt(input, filter.w, startR, startC);
  }, [hasActive, input, filter.w, startR, startC]);

  const [guess, setGuess] = useState<{ r: number; c: number } | null>(null);
  const [reveal, setReveal] = useState(false);

  const canNext = step < totalSteps;

  const responseColorize = useMemo(() => {
    let mn = Infinity;
    let mx = -Infinity;
    for (let r = 0; r < outH; r++) {
      for (let c = 0; c < outW; c++) {
        mn = Math.min(mn, fullResponse[r][c]);
        mx = Math.max(mx, fullResponse[r][c]);
      }
    }
    const span = Math.max(1e-9, mx - mn);

    return (v: number) => {
      const t = (v - mn) / span;
      const a = 0.06 + 0.22 * t;
      const bg = `rgba(124,200,255,${a})`;
      const fg = t > 0.78 ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.92)";
      return { bg, fg };
    };
  }, [fullResponse, outH, outW]);

  function regenerate() {
    setSeed((s) => s + 1);
    setStep(0);
    setGuess(null);
    setReveal(false);
  }

  function onChangeFilter(nextId: string) {
    setFilterId(nextId);
    setStep(0);
    setGuess(null);
    setReveal(false);
    setSeed((s) => s + 1);
  }

  const inputCell = 22;   // smaller → fits on screen
  const heatCell = 22;    // keep heatmap visible too
  const filterCell = 34;

  return (
    <div className="card stack">
      {/* Header / Controls */}
      <div className="hud">
        <div className="stack" style={{ gap: 4 }}>
          <h3 style={{ margin: 0 }}>Pattern Match Challenge</h3>
          <div className="kpi">
            Input 12×12 • Filter 3×3 • Output 10×10 • Step {step}/{totalSteps}
          </div>
        </div>

        <div className="spacer" />

        <div className="row" style={{ gap: 10 }}>
          <div className="select-wrap">
            <select
              className="select"
              value={filterId}
              onChange={(e) => onChangeFilter(e.target.value)}
              aria-label="Choose filter"
            >
              {FILTERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <button className="btn" onClick={regenerate}>
            Regenerate
          </button>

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

      {/* ✅ One screen layout */}
      <div className="one-screen">
        {/* LEFT PANE (Input + Filter) */}
        <div className="pane card-tight" style={{ background: "rgba(255,255,255,0.03)" }}>
          <div className="panel-title">
            <h4 style={{ margin: 0 }}>Input</h4>
            <div className="kpi">highlight = current window</div>
          </div>

          <div className="pane-scroll" style={{ paddingTop: 10 }}>
            <div className="grid-compact-row">
              <div className="stack" style={{ gap: 10 }}>
                <CompactGrid
                  matrix={input}
                  cell={inputCell}
                  highlight={hasActive ? { r: startR, c: startC, size: K } : undefined}
                />
                <div className="small">
                  Contains one <b>pattern patch</b> and one <b>strong mismatch patch</b>.
                </div>
              </div>

              <div className="stack" style={{ gap: 10 }}>
                <div className="panel-title">
                  <h4 style={{ margin: 0 }}>Filter (3×3)</h4>
                  <div className="kpi">fixed weights</div>
                </div>
                <CompactGrid matrix={filter.w} cell={filterCell} />
                <div className="small">Slide over input → dot products → response.</div>

                <div className="small" style={{ opacity: 0.9 }}>
                  (Hidden: pattern @ <b>({posMatch.r},{posMatch.c})</b>, mismatch @{" "}
                  <b>({posMismatch.r},{posMismatch.c})</b>)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANE (Heatmap + Inspector always visible) */}
        <div className="pane">
          <div className="card card-tight" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="panel-title">
              <h4 style={{ margin: 0 }}>Response Map (Heatmap)</h4>
              <div className="kpi">click a cell to guess max</div>
            </div>

            <div style={{ paddingTop: 10 }}>
              <CompactGrid
                matrix={responseProgress}
                cell={heatCell}
                highlight={hasActive ? { r: outR, c: outC, size: 1 } : undefined}
                onCellClick={(r, c) => setGuess({ r, c })}
                valueColorize={(v) => responseColorize(v)}
                selected={guess}
              />
            </div>

            <div className="small" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
              <span>🔵 current computed cell</span>
              <span>⬜ your guess</span>
              <span>brighter = stronger response</span>
            </div>
          </div>

          <div style={{ height: 12 }} />

          <div className="card card-tight" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="panel-title">
              <h4 style={{ margin: 0 }}>Inspector</h4>
              <button className="btn" onClick={() => setReveal((r) => !r)}>
                {reveal ? "Hide answer" : "Reveal answer"}
              </button>
            </div>

            {!hasActive ? (
              <div className="stack" style={{ gap: 10, marginTop: 10 }}>
                <div className="small">
                  Click <b>Next</b> to start scanning. Each step computes one output cell.
                </div>
                <div className="small">Then click the heatmap where you think the maximum is.</div>
              </div>
            ) : (
              <div className="stack" style={{ gap: 10, marginTop: 10 }}>
                <div className="small">
                  Window: rows <b>{startR}..{startR + K - 1}</b>, cols <b>{startC}..{startC + K - 1}</b>
                </div>

                <div className="code">{convNow ? `${convNow.expr} = ${fmt(convNow.sum)}` : "—"}</div>
              </div>
            )}

            <div style={{ height: 10 }} />

            <div className="small">
              Your guess: <b>{guess ? `(${guess.r}, ${guess.c})` : "—"}</b>
            </div>

            {reveal ? (
              <div className="small" style={{ marginTop: 6 }}>
                Best: <b>({best.r}, {best.c})</b> value <b>{fmt(best.v)}</b>
              </div>
            ) : (
              <div className="small" style={{ marginTop: 6 }}>
                Tip: strongest response is usually at the pattern patch location.
              </div>
            )}

            {guess && reveal ? (
              <div className="small" style={{ marginTop: 8 }}>
                {guess.r === best.r && guess.c === best.c ? (
                  <span>✅ Correct — you found the strongest match!</span>
                ) : (
                  <span>❌ Not this one — try another cell.</span>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
