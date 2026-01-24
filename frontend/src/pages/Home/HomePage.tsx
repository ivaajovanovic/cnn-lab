import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const nav = useNavigate();

  return (
    <div className="stack" style={{ gap: 14 }}>
      <h2 style={{ margin: 0 }}>Welcome to CNN Lab</h2>
      <p className="small" style={{ maxWidth: 720 }}>
        This application helps you understand convolutional neural networks from basic operations to model
        explainability.
      </p>

      <div className="row" style={{ gap: 12 }}>
        <button className="btn" onClick={() => nav("/foundations")} style={{ padding: "12px 14px" }}>
          Start Foundations
        </button>
        <button className="btn" onClick={() => nav("/xray")} style={{ padding: "12px 14px" }}>
          Go to Model X-Ray
        </button>
      </div>

      <div className="card">
        <div className="panel-title">
          <h4 style={{ margin: 0 }}>Recommended path</h4>
        </div>
        <ol className="small" style={{ margin: "10px 0 0 18px", padding: 0 }}>
          <li>Convolution Lab → understand multiply + sum</li>
          <li>Pooling Lab → max vs average</li>
          <li>Stride & Padding → output size + edge handling</li>
          <li>Pattern Match → “where responses peak” intuition</li>
          <li>X-Ray → feature maps + heatmaps (Grad-CAM later)</li>
        </ol>
      </div>
    </div>
  );
}
