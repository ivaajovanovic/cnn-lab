import ConvolutionLab from "../../components/foundations/ConvolutionLab";

export default function FoundationsPage() {
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="stack" style={{ gap: 6 }}>
        <h2 style={{ margin: 0 }}>Foundations</h2>
        <p className="small" style={{ margin: 0 }}>
          Learn how convolution and pooling work step by step.
        </p>
      </div>

      <hr
        style={{
          width: "100%",
          border: "none",
          borderTop: "1px solid rgba(255,255,255,0.14)",
          margin: "8px 0 0 0",
        }}
      />

      <ConvolutionLab />
    </div>
  );
}
