import { NavLink, Outlet } from "react-router-dom";

export default function FoundationsPage() {
  return (
    <div className="container stack">
      <h2 style={{ margin: 0 }}>Foundations</h2>
      <p className="small">
        Learn how convolution, pooling, activation, stride/padding work step by step — then connect it to CNN intuition.
      </p>

      <div className="nav-tabs" style={{ alignSelf: "flex-start" }}>
        <NavLink
          to="/foundations"
          end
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

        <NavLink
          to="/foundations/stride-padding"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Stride &amp; Padding
        </NavLink>

        <NavLink
          to="/foundations/pattern-match"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Pattern Match
        </NavLink>

        <NavLink
          to="/foundations/receptive-fields"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Receptive Fields
        </NavLink>
      </div>

      <Outlet />
    </div>
  );
}
