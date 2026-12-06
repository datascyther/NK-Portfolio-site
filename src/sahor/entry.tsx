import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./tokens.css";
import "./layout.css";
import "./mobile.css";
import SahorApp from "./SahorApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SahorApp />
  </StrictMode>
);
