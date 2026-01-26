import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { ActivationTracePoint } from "../../lib/api";

interface ActivationChartProps {
  trace: ActivationTracePoint[];
  traceB?: ActivationTracePoint[];
  title?: string;
}

/**
 * ActivationChart displays layer-wise activation strength as data flows through the network.
 * 
 * This chart shows the average magnitude of neuron activations at each layer, computed via:
 * - Global average pooling over spatial dimensions of feature maps
 * - Mean across all channels in that layer
 * 
 * Important: This is NOT class confidence at each layer - it's a measure of how intensely
 * neurons are firing. Only the output layer shows actual class probability.
 * 
 * Supports dual mode: when traceB is provided, displays two lines for comparison.
 */
export default function ActivationChart({
  trace,
  traceB,
}: ActivationChartProps) {
  // Merge data from both traces
  const chartData = trace.map((point, idx) => {
    const dataPoint: any = {
      name: point.layer,
      activation: point.activation_strength, // For single mode
      activationA: point.activation_strength, // For dual mode
      channels: point.num_channels,
      index: idx,
    };
    
    // Add Image B data if available
    if (traceB && traceB[idx]) {
      dataPoint.activationB = traceB[idx].activation_strength;
    }
    
    return dataPoint;
  });

  // Debug: log chart data
  console.log('Chart data:', chartData);
  console.log('Has traceB:', !!traceB);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.2)" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={70} 
            fontSize={12}
            stroke="rgba(255,255,255,0.9)"
          />
          <YAxis 
            domain={[0, 1]}
            label={{ value: "Activation Strength", angle: -90, position: "insideLeft", fontSize: 12, fill: 'rgba(255,255,255,0.9)' }} 
            fontSize={12}
            stroke="rgba(255,255,255,0.9)"
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div style={{ 
                    backgroundColor: 'var(--panel-strong)', 
                    padding: '8px', 
                    border: '1px solid var(--border)', 
                    borderRadius: '4px', 
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)', 
                    fontSize: '0.75rem',
                    color: 'var(--text)'
                  }}>
                    <p style={{ fontWeight: 600, marginBottom: '4px' }}>{data.name}</p>
                    {data.activationA !== undefined && data.activationB !== undefined ? (
                      // Dual mode tooltip
                      <>
                        <p style={{ color: 'rgba(59, 130, 246, 1)' }}>Image A: {data.activationA.toFixed(4)}</p>
                        <p style={{ color: 'rgba(245, 158, 11, 1)' }}>Image B: {data.activationB.toFixed(4)}</p>
                      </>
                    ) : (
                      // Single mode tooltip
                      <p>Activation Strength: {(data.activation || data.activationA).toFixed(4)}</p>
                    )}
                    <p style={{ opacity: 0.7, marginTop: '4px' }}>{data.channels} channels</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend 
            wrapperStyle={{ fontSize: '0.875rem', paddingTop: '10px' }}
            iconType="line"
          />
          <Line
            type="monotone"
            dataKey="activationA"
            stroke="#3b82f6"
            strokeWidth={5}
            dot={{ fill: '#3b82f6', r: 6 }}
            activeDot={{ r: 8 }}
            name="Image A"
            isAnimationActive={false}
            connectNulls={true}
          />
          {traceB && (
            <Line
              type="monotone"
              dataKey="activationB"
              stroke="#f59e0b"
              strokeWidth={5}
              dot={{ fill: '#f59e0b', r: 6 }}
              activeDot={{ r: 8 }}
              name="Image B"
              isAnimationActive={false}
              connectNulls={true}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
