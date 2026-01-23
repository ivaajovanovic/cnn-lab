import { useEffect, useState } from "react";
import { healthCheck } from "./lib/api";

function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    healthCheck()
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("error"));
  }, []);

  return (
    <div
      style={{
        padding: 32,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1>CNN Lab</h1>
      <p>
        Backend status: <b>{status}</b>
      </p>
    </div>
  );
}

export default App;
