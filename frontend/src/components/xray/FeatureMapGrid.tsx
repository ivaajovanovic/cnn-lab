import { FeatureMap } from "../../lib/api";
import { useRef, useEffect } from "react";

interface FeatureMapGridProps {
  featureMap: FeatureMap;
  title?: string;
}

export default function FeatureMapGrid({
  featureMap,
  title,
}: FeatureMapGridProps) {
  const { channels, num_channels, height, width } = featureMap;

  return (
    <div>
      {title && <h4 style={{ fontWeight: 600, fontSize: '1.125rem', marginBottom: '8px' }}>{title}</h4>}
      <div style={{ fontSize: '0.875rem', marginBottom: '12px', opacity: 0.7 }}>
        Shape: {num_channels} channels × {height} × {width}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', padding: '4px' }}>
        {channels.map((channel, idx) => (
          <div key={idx} style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.75rem', marginBottom: '6px', opacity: 0.6 }}>Channel {idx}</div>
            <ChannelVisualization data={channel} />
          </div>
        ))}
      </div>

      {num_channels > channels.length && (
        <div style={{ fontSize: '0.875rem', fontStyle: 'italic', marginTop: '12px', opacity: 0.6 }}>
          Showing {channels.length} of {num_channels} channels
        </div>
      )}
    </div>
  );
}

function ChannelVisualization({ data }: { data: number[][] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data || data.length === 0) return;

    const height = data.length;
    const width = data[0].length;
    
    // Set canvas size
    const scale = 4; // Make pixels bigger
    canvas.width = width * scale;
    canvas.height = height * scale;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw each pixel
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = data[y][x];
        ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }, [data]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: 'auto', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}
    />
  );
}
