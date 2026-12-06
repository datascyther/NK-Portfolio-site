import "./sahor/tokens.css";
import "./sahor/layout.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SahorApp from "./sahor/SahorApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SahorApp />
  </StrictMode>
);
