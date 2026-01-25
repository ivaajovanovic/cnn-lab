import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { ActivationTracePoint } from "../../lib/api";

interface ActivationChartProps {
  trace: ActivationTracePoint[];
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
 */
export default function ActivationChart({
  trace,
}: ActivationChartProps) {
  const chartData = trace.map((point, idx) => ({
    name: point.layer,
    activation: point.activation_strength,
    channels: point.num_channels,
    index: idx,
  }));

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={70} 
            fontSize={12}
            stroke="var(--text)"
          />
          <YAxis 
            label={{ value: "Activation Strength", angle: -90, position: "insideLeft", fontSize: 12 }} 
            fontSize={12}
            stroke="var(--text)"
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
                    <p>Activation Strength: {data.activation.toFixed(4)}</p>
                    <p style={{ opacity: 0.7, marginTop: '4px' }}>{data.channels} channels</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Line
            type="monotone"
            dataKey="activation"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--accent)' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
