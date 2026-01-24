import { NavLink, Routes, Route } from "react-router-dom";

import HomePage from "./pages/Home/HomePage";
import FoundationsPage from "./pages/Foundations/FoundationsPage";
import XRayPage from "./pages/XRay/XRayPage";

export default function App() {
  return (
    <div className="app-shell">
      <div className="container">
        <h1 style={{ margin: 0 }}>CNN Lab</h1>

        <div className="navbar">
          <div className="nav-tabs">
            <NavLink to="/" end className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}>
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

        <div style={{ height: 16 }} />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/foundations" element={<FoundationsPage />} />
          <Route path="/xray" element={<XRayPage />} />
        </Routes>
      </div>
    </div>
  );
}
