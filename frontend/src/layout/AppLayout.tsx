import { NavLink, Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="container stack" style={{ gap: 18 }}>
      <h1 style={{ margin: 0 }}>CNN Lab</h1>

      <div className="nav-tabs" style={{ alignSelf: "flex-start" }}>
        <NavLink to="/" end className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}>
          Home
        </NavLink>

        <NavLink
          to="/foundations"
          className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}
        >
          Foundations
        </NavLink>

        <NavLink to="/xray" className={({ isActive }) => `nav-tab ${isActive ? "active" : ""}`}>
          X-Ray
        </NavLink>
      </div>

      <Outlet />
    </div>
  );
}
