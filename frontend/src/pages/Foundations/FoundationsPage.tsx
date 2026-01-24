import { useState } from "react";
import ConvolutionLab from "../../components/foundations/ConvolutionLab";
import PoolingLab from "./PoolingLab";

type Tab = "convolution" | "pooling";

export default function FoundationsPage() {
  const [tab, setTab] = useState<Tab>("convolution");

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 6 }}>
        <h2>Foundations</h2>
        <p>Learn how convolution and pooling work step by step.</p>
      </div>

      <div className="segmented" role="tablist" aria-label="Foundations tabs">
        <button
          type="button"
          className={`seg-btn ${tab === "convolution" ? "active" : ""}`}
          onClick={() => setTab("convolution")}
          role="tab"
          aria-selected={tab === "convolution"}
        >
          Convolution
        </button>

        <button
          type="button"
          className={`seg-btn ${tab === "pooling" ? "active" : ""}`}
          onClick={() => setTab("pooling")}
          role="tab"
          aria-selected={tab === "pooling"}
        >
          Pooling
        </button>
      </div>

      {tab === "convolution" ? <ConvolutionLab /> : <PoolingLab />}
    </div>
  );
}
