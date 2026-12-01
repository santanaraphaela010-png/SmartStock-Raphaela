import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/animacoes.css";
import { ativarOndulacao } from "./utils/ondulacao";
import App from "./App";

ativarOndulacao();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
