import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { GameProgressProvider } from "./game/progression/GameProgressProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GameProgressProvider>
      <App />
    </GameProgressProvider>
  </StrictMode>,
);
