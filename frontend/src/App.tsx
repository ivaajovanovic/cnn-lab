import { Routes, Route, Link } from "react-router-dom";
import HomePage from "./pages/Home/HomePage";
import FoundationsPage from "./pages/Foundations/FoundationsPage";
import XRayPage from "./pages/XRay/XRayPage";

function App() {
  return (
    <div style={{ padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1>CNN Lab</h1>
        <nav style={{ display: "flex", gap: 16 }}>
          <Link to="/">Home</Link>
          <Link to="/foundations">Foundations</Link>
          <Link to="/xray">X-Ray</Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/foundations" element={<FoundationsPage />} />
        <Route path="/xray" element={<XRayPage />} />
      </Routes>
    </div>
  );
}

export default App;
