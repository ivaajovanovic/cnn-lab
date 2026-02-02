import { useState, useMemo } from "react";

type DataPoint = { x: number; y: number };

function generateLayerData(mean: number, std: number, n: number): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < n; i++) {
    // Box-Muller transform for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const value = mean + std * z0;
    points.push({ x: i, y: value });
  }
  return points;
}

function batchNormalize(data: DataPoint[]): DataPoint[] {
  const values = data.map((p) => p.y);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance + 1e-8);

  return data.map((p) => ({ x: p.x, y: (p.y - mean) / std }));
}

function getStats(data: DataPoint[]) {
  const values = data.map((p) => p.y);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { mean, std, min, max };
}

function DistributionChart({
  data,
  title,
  normalized,
}: {
  data: DataPoint[];
  title: string;
  normalized?: boolean;
}) {
  const stats = getStats(data);
  const width = 320;
  const height = 180;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Scale based on whether normalized or not
  const yMin = normalized ? -3 : Math.min(stats.min, 0);
  const yMax = normalized ? 3 : Math.max(stats.max, 1);
  const yRange = yMax - yMin;

  const scaleX = (x: number) => padding.left + (x / data.length) * chartWidth;
  const scaleY = (y: number) => padding.top + chartHeight - ((y - yMin) / yRange) * chartHeight;

  // Points path
  const pathData = data.map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(p.x)} ${scaleY(p.y)}`).join(" ");

  // Mean line
  const meanY = scaleY(stats.mean);

  // Grid lines
  const gridLines = normalized
    ? [-2, -1, 0, 1, 2]
    : [yMin, yMin + yRange * 0.25, yMin + yRange * 0.5, yMin + yRange * 0.75, yMax];

  return (
    <div className="card stack" style={{ gap: 12 }}>
      <div className="stack" style={{ gap: 4 }}>
        <h4 style={{ margin: 0 }}>{title}</h4>
        <div style={{ display: "flex", gap: 16, fontSize: 12 }}>
          <span className="kpi">
            Mean: <strong>{stats.mean.toFixed(2)}</strong>
          </span>
          <span className="kpi">
            Std: <strong>{stats.std.toFixed(2)}</strong>
          </span>
          <span className="kpi">
            Range: <strong>{stats.min.toFixed(1)} to {stats.max.toFixed(1)}</strong>
          </span>
        </div>
      </div>

      <svg width={width} height={height} style={{ background: "rgba(0,0,0,0.2)", borderRadius: 10 }}>
        {/* Grid lines */}
        {gridLines.map((value, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              y1={scaleY(value)}
              x2={width - padding.right}
              y2={scaleY(value)}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            <text
              x={padding.left - 8}
              y={scaleY(value) + 4}
              fill="rgba(255,255,255,0.5)"
              fontSize="10"
              textAnchor="end"
            >
              {value.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Mean line */}
        <line
          x1={padding.left}
          y1={meanY}
          x2={width - padding.right}
          y2={meanY}
          stroke="#22c55e"
          strokeWidth="2"
          strokeDasharray="4,4"
        />

        {/* Data path */}
        <path d={pathData} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />

        {/* Axes */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={height - padding.bottom}
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
        />
        <line
          x1={padding.left}
          y1={height - padding.bottom}
          x2={width - padding.right}
          y2={height - padding.bottom}
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
        />

        {/* Labels */}
        <text
          x={padding.left + chartWidth / 2}
          y={height - 5}
          fill="rgba(255,255,255,0.7)"
          fontSize="11"
          textAnchor="middle"
        >
          Samples
        </text>
        <text
          x={15}
          y={padding.top + chartHeight / 2}
          fill="rgba(255,255,255,0.7)"
          fontSize="11"
          textAnchor="middle"
          transform={`rotate(-90, 15, ${padding.top + chartHeight / 2})`}
        >
          Activation Value
        </text>
      </svg>
    </div>
  );
}

export default function BatchNormalizationLab() {
  const [seed, setSeed] = useState(0);
  const [layer1Mean, setLayer1Mean] = useState(5);
  const [layer1Std, setLayer1Std] = useState(3);
  const [layer2Mean, setLayer2Mean] = useState(12);
  const [layer2Std, setLayer2Std] = useState(8);

  const layer1Raw = useMemo(() => {
    Math.random(); // consume seed
    return generateLayerData(layer1Mean, layer1Std, 50);
  }, [seed, layer1Mean, layer1Std]);

  const layer2Raw = useMemo(() => {
    Math.random(); // consume seed
    return generateLayerData(layer2Mean, layer2Std, 50);
  }, [seed, layer2Mean, layer2Std]);

  const layer1Norm = useMemo(() => batchNormalize(layer1Raw), [layer1Raw]);
  const layer2Norm = useMemo(() => batchNormalize(layer2Raw), [layer2Raw]);

  return (
    <div className="stack" style={{ gap: 24 }}>
      {/* Header */}
      <div className="card stack" style={{ gap: 12 }}>
        <h3 style={{ margin: 0 }}>Batch Normalization</h3>
        <p style={{ margin: 0, lineHeight: 1.6 }}>
          During training, layer outputs can have wildly different scales, causing{" "}
          <strong>unstable gradients</strong> and <strong>slow learning</strong>. Batch Normalization
          normalizes each layer's output to have <strong>mean ≈ 0</strong> and <strong>std ≈ 1</strong>,
          stabilizing training and speeding up convergence.
        </p>

        <div
          className="row"
          style={{
            gap: 12,
            padding: 12,
            background: "rgba(59, 130, 246, 0.1)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: 10,
          }}
        >
          <div style={{ fontSize: 20 }}>💡</div>
          <div style={{ flex: 1, fontSize: 14, lineHeight: 1.5 }}>
            <strong>Why it matters:</strong> Without Batch Norm, Layer 2 might have values in the range
            [-50, 100] while Layer 1 has [0, 10]. This makes gradient descent struggle. Batch Norm brings
            all layers to the same scale.
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card stack" style={{ gap: 16 }}>
        <h4 style={{ margin: 0 }}>Simulate Layer Activations</h4>
        <p className="small" style={{ margin: 0 }}>
          Adjust mean and standard deviation to see how different layers might have different distributions
          without Batch Norm.
        </p>

        <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 250 }}>
            <label className="small" style={{ fontWeight: 600 }}>
              Layer 1 Mean: {layer1Mean.toFixed(1)}
            </label>
            <input
              type="range"
              min="-10"
              max="20"
              step="0.5"
              value={layer1Mean}
              onChange={(e) => setLayer1Mean(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 250 }}>
            <label className="small" style={{ fontWeight: 600 }}>
              Layer 1 Std Dev: {layer1Std.toFixed(1)}
            </label>
            <input
              type="range"
              min="0.5"
              max="10"
              step="0.5"
              value={layer1Std}
              onChange={(e) => setLayer1Std(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>
        </div>

        <div className="row" style={{ gap: 24, flexWrap: "wrap" }}>
          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 250 }}>
            <label className="small" style={{ fontWeight: 600 }}>
              Layer 2 Mean: {layer2Mean.toFixed(1)}
            </label>
            <input
              type="range"
              min="-10"
              max="30"
              step="0.5"
              value={layer2Mean}
              onChange={(e) => setLayer2Mean(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 250 }}>
            <label className="small" style={{ fontWeight: 600 }}>
              Layer 2 Std Dev: {layer2Std.toFixed(1)}
            </label>
            <input
              type="range"
              min="0.5"
              max="15"
              step="0.5"
              value={layer2Std}
              onChange={(e) => setLayer2Std(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>
        </div>

        <button onClick={() => setSeed((s) => s + 1)} className="btn-secondary">
          🎲 Regenerate Data
        </button>
      </div>

      {/* Visualization */}
      <div className="card stack" style={{ gap: 16 }}>
        <h4 style={{ margin: 0 }}>Without Batch Normalization</h4>
        <p className="small" style={{ margin: 0 }}>
          Notice how layers can have very different scales. This causes <strong>training instability</strong>
          .
        </p>
        <div className="row" style={{ gap: 16, flexWrap: "wrap" }}>
          <DistributionChart data={layer1Raw} title="Layer 1 Activations" />
          <DistributionChart data={layer2Raw} title="Layer 2 Activations" />
        </div>
      </div>

      <div className="card stack" style={{ gap: 16 }}>
        <h4 style={{ margin: 0 }}>With Batch Normalization</h4>
        <p className="small" style={{ margin: 0 }}>
          After Batch Norm, all layers have <strong>mean ≈ 0, std ≈ 1</strong>. Gradients flow smoothly!
        </p>
        <div className="row" style={{ gap: 16, flexWrap: "wrap" }}>
          <DistributionChart data={layer1Norm} title="Layer 1 Normalized" normalized />
          <DistributionChart data={layer2Norm} title="Layer 2 Normalized" normalized />
        </div>
      </div>

      {/* Explanation */}
      <div className="card stack" style={{ gap: 12 }}>
        <h4 style={{ margin: 0 }}>How Batch Normalization Works</h4>
        <div className="stack" style={{ gap: 12, fontSize: 14, lineHeight: 1.6 }}>
          <div>
            <strong>1. Calculate batch statistics:</strong>
            <div
              style={{
                fontFamily: "monospace",
                padding: 12,
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                marginTop: 8,
              }}
            >
              μ = mean(batch)
              <br />
              σ² = variance(batch)
            </div>
          </div>

          <div>
            <strong>2. Normalize:</strong>
            <div
              style={{
                fontFamily: "monospace",
                padding: 12,
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                marginTop: 8,
              }}
            >
              x̂ = (x - μ) / √(σ² + ε)
            </div>
          </div>

          <div>
            <strong>3. Scale and shift (learnable):</strong>
            <div
              style={{
                fontFamily: "monospace",
                padding: 12,
                background: "rgba(0,0,0,0.3)",
                borderRadius: 8,
                marginTop: 8,
              }}
            >
              y = γ * x̂ + β
            </div>
            <p className="small" style={{ marginTop: 8 }}>
              γ (scale) and β (shift) are learned parameters that let the network recover the optimal
              distribution if needed.
            </p>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="card stack" style={{ gap: 12 }}>
        <h4 style={{ margin: 0 }}>Benefits</h4>
        <div className="row" style={{ gap: 16, flexWrap: "wrap" }}>
          <div
            className="stack"
            style={{
              flex: 1,
              minWidth: 200,
              padding: 16,
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              borderRadius: 10,
              gap: 8,
            }}
          >
            <div style={{ fontSize: 24 }}>⚡</div>
            <strong>Faster Training</strong>
            <p className="small" style={{ margin: 0 }}>
              Allows higher learning rates without divergence
            </p>
          </div>

          <div
            className="stack"
            style={{
              flex: 1,
              minWidth: 200,
              padding: 16,
              background: "rgba(59, 130, 246, 0.1)",
              border: "1px solid rgba(59, 130, 246, 0.3)",
              borderRadius: 10,
              gap: 8,
            }}
          >
            <div style={{ fontSize: 24 }}>🎯</div>
            <strong>Better Gradients</strong>
            <p className="small" style={{ margin: 0 }}>
              Prevents vanishing/exploding gradients
            </p>
          </div>

          <div
            className="stack"
            style={{
              flex: 1,
              minWidth: 200,
              padding: 16,
              background: "rgba(168, 85, 247, 0.1)",
              border: "1px solid rgba(168, 85, 247, 0.3)",
              borderRadius: 10,
              gap: 8,
            }}
          >
            <div style={{ fontSize: 24 }}>🛡️</div>
            <strong>Regularization</strong>
            <p className="small" style={{ margin: 0 }}>
              Acts as slight regularization, reducing overfitting
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
