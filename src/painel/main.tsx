import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Painel } from "./Painel";
import "../styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Painel />
  </StrictMode>,
);
