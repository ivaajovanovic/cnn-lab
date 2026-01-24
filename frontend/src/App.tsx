import { Routes, Route, NavLink, Outlet } from "react-router-dom";

import HomePage from "./pages/Home/HomePage";
import XRayPage from "./pages/XRay/XRayPage";

import FoundationsPage from "./pages/Foundations/FoundationsPage";
import PoolingLab from "./pages/Foundations/PoolingLab";
import ActivationLab from "./pages/Foundations/ActivationLab";
import StridePaddingLab from "./pages/Foundations/StridePaddingLab";
import ConvolutionLab from "./pages/Foundations/ConvolutionLab";

function TopNavLayout() {
  return (
    <div className="app-shell">
      <div className="container stack" style={{ gap: 18 }}>
        <div className="stack" style={{ gap: 10 }}>
          <h1 style={{ margin: 0, fontSize: 44, letterSpacing: 0.2 }}>CNN Lab</h1>

          <div className="nav-tabs">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
            >
              Home
            </NavLink>

            <NavLink
              to="/foundations"
              className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
            >
              Foundations
            </NavLink>

            <NavLink
              to="/xray"
              className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
            >
              X-Ray
            </NavLink>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<TopNavLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/xray" element={<XRayPage />} />

        <Route path="/foundations" element={<FoundationsPage />}>
          <Route index element={<ConvolutionLab />} />
          <Route path="convolution" element={<ConvolutionLab />} />
          <Route path="pooling" element={<PoolingLab />} />
          <Route path="activation" element={<ActivationLab />} />
          <Route path="stride-padding" element={<StridePaddingLab />} />
        </Route>
      </Route>
    </Routes>
  );
}
