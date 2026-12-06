import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./pages.css";
import "./reference.css";
import ReferenceApp from "./ReferenceApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode><ReferenceApp /></StrictMode>,
);
