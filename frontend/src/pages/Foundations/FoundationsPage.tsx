import { NavLink, Routes, Route, Navigate } from "react-router-dom";

import ConvolutionLab from "./ConvolutionLab";
import PoolingLab from "./PoolingLab";
import ActivationLab from "./ActivationLab";

export default function FoundationsPage() {
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 8 }}>
        <h2 style={{ margin: 0 }}>Foundations</h2>
        <p>Learn how convolution and pooling work step by step.</p>
      </div>

      {/* Sub-tabs (ABSOLUTE PATHS to avoid URL appending) */}
      <div className="nav-tabs" style={{ width: "fit-content" }}>
        <NavLink
          to="/foundations/convolution"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Convolution
        </NavLink>

        <NavLink
          to="/foundations/pooling"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Pooling
        </NavLink>

        <NavLink
          to="/foundations/activation"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Activation
        </NavLink>
      </div>

      <Routes>
        {/* /foundations -> /foundations/convolution */}
        <Route path="/" element={<Navigate to="/foundations/convolution" replace />} />

        <Route path="convolution" element={<ConvolutionLab />} />
        <Route path="pooling" element={<PoolingLab />} />
        <Route path="activation" element={<ActivationLab />} />

        {/* Any weird nested path -> go back to convolution */}
        <Route path="*" element={<Navigate to="/foundations/convolution" replace />} />
      </Routes>
    </div>
  );
}
