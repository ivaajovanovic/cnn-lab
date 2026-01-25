import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TracePoint } from "../../lib/api";

interface ConfidenceChartProps {
  trace: TracePoint[];
  title?: string;
}

export default function ConfidenceChart({
  trace,
  title = "Activation Strength by Layer",
}: ConfidenceChartProps) {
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
            label={{ value: "Activation", angle: -90, position: "insideLeft", fontSize: 12 }} 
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
                    <p>Activation: {data.activation.toFixed(4)}</p>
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
