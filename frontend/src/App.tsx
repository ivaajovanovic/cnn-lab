import { Routes, Route } from "react-router-dom";

import AppLayout from "./layout/AppLayout";

import HomePage from "./pages/Home/HomePage";
import XRayPage from "./pages/XRay/XRayPage";

import FoundationsPage from "./pages/Foundations/FoundationsPage";
import PoolingLab from "./pages/Foundations/PoolingLab";
import ActivationLab from "./pages/Foundations/ActivationLab";
import StridePaddingLab from "./pages/Foundations/StridePaddingLab";
import ConvolutionLab from "./pages/Foundations/ConvolutionLab";
import PatternMatchLab from "./pages/Foundations/PatternMatchLab";

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/xray" element={<XRayPage />} />

          <Route path="/foundations" element={<FoundationsPage />}>
            <Route index element={<ConvolutionLab />} />
            <Route path="pooling" element={<PoolingLab />} />
            <Route path="activation" element={<ActivationLab />} />
            <Route path="stride-padding" element={<StridePaddingLab />} />
            <Route path="pattern-match" element={<PatternMatchLab />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}
