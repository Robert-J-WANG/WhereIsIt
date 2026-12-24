import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "@/app/App";
import { initialiseTheme } from "@/app/theme/theme";
import "./styles/index.css";

// Set the theme before the first render, so the page does not flash.
initialiseTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
