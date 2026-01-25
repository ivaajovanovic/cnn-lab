import { useRef, useEffect } from "react";

interface HeatmapOverlayProps {
  imageUrl: string;
  heatmap: number[][];
  opacity?: number;
}

export default function HeatmapOverlay({
  imageUrl,
  heatmap,
  opacity = 0.5,
}: HeatmapOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !heatmap || heatmap.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    img.onload = () => {
      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original image
      ctx.drawImage(img, 0, 0, img.width, img.height);

      // Create heatmap overlay
      const heatmapHeight = heatmap.length;
      const heatmapWidth = heatmap[0].length;

      const imageData = ctx.createImageData(img.width, img.height);

      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          // Map image coordinates to heatmap coordinates
          const hx = Math.floor((x / img.width) * heatmapWidth);
          const hy = Math.floor((y / img.height) * heatmapHeight);

          const value = heatmap[hy][hx];

          // Apply jet colormap
          const idx = (y * img.width + x) * 4;
          const color = jetColormap(value);

          imageData.data[idx] = color[0];
          imageData.data[idx + 1] = color[1];
          imageData.data[idx + 2] = color[2];
          imageData.data[idx + 3] = Math.floor(255 * opacity * value);
        }
      }

      // Draw heatmap overlay
      ctx.putImageData(imageData, 0, 0);
    };
  }, [imageUrl, heatmap, opacity]);

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
      <img
        ref={imgRef}
        src={imageUrl}
        alt="Input"
        style={{ display: 'none' }}
        crossOrigin="anonymous"
      />
      <canvas ref={canvasRef} style={{ width: '100%', height: 'auto', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }} />
    </div>
  );
}

// Jet colormap implementation
function jetColormap(value: number): [number, number, number] {
  const r = Math.max(0, Math.min(255, Math.floor(255 * (1.5 - 4 * Math.abs(value - 0.75)))));
  const g = Math.max(0, Math.min(255, Math.floor(255 * (1.5 - 4 * Math.abs(value - 0.5)))));
  const b = Math.max(0, Math.min(255, Math.floor(255 * (1.5 - 4 * Math.abs(value - 0.25)))));
  return [r, g, b];
}
